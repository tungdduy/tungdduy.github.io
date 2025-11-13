package com.example.demo;

import com.example.resource.Resource;
import java.util.concurrent.BlockingQueue;
import java.util.concurrent.LinkedBlockingQueue;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.concurrent.atomic.AtomicLong;
import java.util.logging.Logger;

/**
 * Example implementation of a message queue client resource.
 * This demonstrates a lower-priority resource for asynchronous messaging.
 *
 * <p>In a real implementation, this would connect to systems like RabbitMQ,
 * Apache Kafka, or AWS SQS for message publishing and consumption.</p>
 */
public class MessageQueueClient implements Resource {

    private static final Logger LOGGER = Logger.getLogger(MessageQueueClient.class.getName());
    private final AtomicBoolean initialized = new AtomicBoolean(false);
    private final AtomicBoolean terminated = new AtomicBoolean(false);

    // Simulated message queue
    private BlockingQueue<String> messageQueue;
    private Thread consumerThread;
    private final AtomicLong messagesSent = new AtomicLong(0);
    private final AtomicLong messagesProcessed = new AtomicLong(0);

    @Override
    public void initialize() throws Exception {
        if (initialized.getAndSet(true)) {
            LOGGER.info("MessageQueueClient already initialized");
            return;
        }

        LOGGER.info("Initializing MessageQueueClient...");

        // Simulate connection to message broker
        Thread.sleep(80);

        this.messageQueue = new LinkedBlockingQueue<>(1000);
        this.messagesSent.set(0);
        this.messagesProcessed.set(0);

        // Start a consumer thread to simulate message processing
        startConsumer();

        LOGGER.info("MessageQueueClient initialized and consumer started");
    }

    @Override
    public void terminate() {
        if (terminated.getAndSet(true)) {
            LOGGER.info("MessageQueueClient already terminated");
            return;
        }

        LOGGER.info("Terminating MessageQueueClient...");

        try {
            // Stop the consumer thread
            if (consumerThread != null && consumerThread.isAlive()) {
                consumerThread.interrupt();
                consumerThread.join(2000); // Wait up to 2 seconds
            }

            // Log statistics
            LOGGER.info(String.format("Message statistics - Sent: %d, Processed: %d, Pending: %d",
                    messagesSent.get(), messagesProcessed.get(),
                    messagesSent.get() - messagesProcessed.get()));

            // Clear the queue
            if (messageQueue != null) {
                messageQueue.clear();
            }

        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            LOGGER.warning("Interrupted during MessageQueueClient termination");
        } catch (Exception e) {
            LOGGER.warning("Error during MessageQueueClient termination: " + e.getMessage());
        }

        LOGGER.info("MessageQueueClient terminated");
    }

    @Override
    public String getResourceName() {
        return "MessageQueueClient";
    }

    @Override
    public int getPriority() {
        // Lower priority - initialized after database and cache
        return 30;
    }

    /**
     * Publishes a message to the queue.
     *
     * @param message the message to publish
     * @return true if message was queued successfully
     */
    public boolean publish(String message) {
        if (!initialized.get() || terminated.get()) {
            throw new IllegalStateException("MessageQueueClient not available");
        }

        try {
            boolean queued = messageQueue.offer(message);
            if (queued) {
                messagesSent.incrementAndGet();
                LOGGER.fine(String.format("Message published: %s", message));
            } else {
                LOGGER.warning("Queue full, message rejected");
            }
            return queued;
        } catch (Exception e) {
            LOGGER.warning("Failed to publish message: " + e.getMessage());
            return false;
        }
    }

    /**
     * Starts the consumer thread to process messages.
     */
    private void startConsumer() {
        consumerThread = new Thread(() -> {
            LOGGER.info("Message consumer thread started");
            while (!Thread.currentThread().isInterrupted() && !terminated.get()) {
                try {
                    // Poll for messages with timeout
                    String message = messageQueue.poll(100, java.util.concurrent.TimeUnit.MILLISECONDS);
                    if (message != null) {
                        processMessage(message);
                    }
                } catch (InterruptedException e) {
                    Thread.currentThread().interrupt();
                    break;
                }
            }
            LOGGER.info("Message consumer thread stopped");
        }, "MessageQueueConsumer");

        consumerThread.setDaemon(true);
        consumerThread.start();
    }

    /**
     * Simulates processing a message.
     *
     * @param message the message to process
     */
    private void processMessage(String message) {
        try {
            // Simulate message processing
            Thread.sleep(10);
            messagesProcessed.incrementAndGet();
            LOGGER.fine(String.format("Message processed: %s", message));
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }

    public long getMessagesSent() {
        return messagesSent.get();
    }

    public long getMessagesProcessed() {
        return messagesProcessed.get();
    }

    public int getPendingMessages() {
        return messageQueue != null ? messageQueue.size() : 0;
    }
}
