package com.example.demo;

import com.example.resource.Resource;
import com.example.resource.ResourceFactory;
import java.util.Map;
import java.util.logging.ConsoleHandler;
import java.util.logging.Level;
import java.util.logging.Logger;
import java.util.logging.SimpleFormatter;

/**
 * Demonstration application showing how to use the ResourceFactory
 * with SPI-discovered resources.
 *
 * <p>This application demonstrates:
 * <ul>
 *   <li>Initializing the ResourceFactory</li>
 *   <li>Automatic resource discovery via SPI</li>
 *   <li>Using the managed resources</li>
 *   <li>Proper cleanup and termination</li>
 *   <li>Shutdown hook registration</li>
 * </ul>
 */
public class DemoApplication {

    private static final Logger LOGGER = Logger.getLogger(DemoApplication.class.getName());

    public static void main(String[] args) {
        // Configure logging
        configureLogging();

        LOGGER.info("=== ResourceFactory Demo Application ===\n");

        try {
            // Get the singleton factory instance
            ResourceFactory factory = ResourceFactory.getInstance();

            // Register shutdown hook for automatic cleanup
            factory.registerShutdownHook();

            // Initialize all resources (will discover via SPI)
            LOGGER.info("Step 1: Initializing ResourceFactory...");
            factory.initialize();
            LOGGER.info("ResourceFactory initialized successfully\n");

            // List all discovered resources
            LOGGER.info("Step 2: Listing discovered resources...");
            Map<String, Resource> resources = factory.getAllResources();
            resources.forEach((name, resource) -> {
                LOGGER.info(String.format("  - %s (priority: %d)",
                        name, resource.getPriority()));
            });
            LOGGER.info("");

            // Use the resources
            LOGGER.info("Step 3: Using the resources...");
            useResources(factory);
            LOGGER.info("");

            // Wait a bit to let async operations complete
            Thread.sleep(200);

            // Terminate all resources
            LOGGER.info("Step 4: Terminating ResourceFactory...");
            factory.terminate();
            LOGGER.info("ResourceFactory terminated successfully\n");

            LOGGER.info("=== Demo completed successfully ===");

        } catch (Exception e) {
            LOGGER.log(Level.SEVERE, "Demo application failed", e);
            System.exit(1);
        }
    }

    /**
     * Demonstrates using the managed resources.
     *
     * @param factory the resource factory
     */
    private static void useResources(ResourceFactory factory) {
        // Use Database Connection Pool
        DatabaseConnectionPool dbPool =
                (DatabaseConnectionPool) factory.getResource("DatabaseConnectionPool");
        if (dbPool != null) {
            LOGGER.info("Using DatabaseConnectionPool:");
            String conn1 = dbPool.getConnection();
            String conn2 = dbPool.getConnection();
            LOGGER.info(String.format("  Acquired 2 connections: %s, %s", conn1, conn2));
            LOGGER.info(String.format("  Active connections: %d/%d",
                    dbPool.getActiveConnections(), dbPool.getMaxConnections()));
            dbPool.releaseConnection(conn1);
            LOGGER.info(String.format("  Released 1 connection. Active: %d/%d\n",
                    dbPool.getActiveConnections(), dbPool.getMaxConnections()));
        }

        // Use Cache Service
        CacheService cache = (CacheService) factory.getResource("CacheService");
        if (cache != null) {
            LOGGER.info("Using CacheService:");
            // Put some values
            cache.put("user:1001", "John Doe");
            cache.put("user:1002", "Jane Smith");
            LOGGER.info("  Stored 2 user entries");

            // Get values
            Object user1 = cache.get("user:1001");
            Object user2 = cache.get("user:1002");
            Object user3 = cache.get("user:1003"); // Cache miss
            LOGGER.info(String.format("  Retrieved: %s, %s, %s", user1, user2, user3));

            // Show statistics
            LOGGER.info(String.format("  Cache stats - Size: %d, Hits: %d, Misses: %d, Hit Rate: %.1f%%\n",
                    cache.getCacheSize(), cache.getHitCount(), cache.getMissCount(),
                    cache.getHitRate()));
        }

        // Use Message Queue Client
        MessageQueueClient mqClient =
                (MessageQueueClient) factory.getResource("MessageQueueClient");
        if (mqClient != null) {
            LOGGER.info("Using MessageQueueClient:");
            // Publish some messages
            mqClient.publish("Order created: #12345");
            mqClient.publish("Payment received: $99.99");
            mqClient.publish("Email notification queued");
            LOGGER.info("  Published 3 messages");
            LOGGER.info(String.format("  Queue stats - Sent: %d, Processed: %d, Pending: %d\n",
                    mqClient.getMessagesSent(), mqClient.getMessagesProcessed(),
                    mqClient.getPendingMessages()));
        }
    }

    /**
     * Configures logging for the application.
     */
    private static void configureLogging() {
        // Set root logger level
        Logger rootLogger = Logger.getLogger("");
        rootLogger.setLevel(Level.INFO);

        // Configure console handler
        ConsoleHandler handler = new ConsoleHandler();
        handler.setLevel(Level.INFO);
        handler.setFormatter(new SimpleFormatter());

        // Remove default handlers and add our configured one
        for (var h : rootLogger.getHandlers()) {
            rootLogger.removeHandler(h);
        }
        rootLogger.addHandler(handler);

        // Set specific logger levels
        Logger.getLogger("com.example.resource").setLevel(Level.INFO);
        Logger.getLogger("com.example.demo").setLevel(Level.INFO);
    }
}
