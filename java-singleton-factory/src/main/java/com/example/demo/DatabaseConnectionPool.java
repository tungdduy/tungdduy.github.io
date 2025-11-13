package com.example.demo;

import com.example.resource.Resource;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.logging.Logger;

/**
 * Example implementation of a database connection pool resource.
 * This demonstrates a high-priority resource that other resources might depend on.
 *
 * <p>In a real implementation, this would manage actual database connections,
 * connection pooling, and proper cleanup.</p>
 */
public class DatabaseConnectionPool implements Resource {

    private static final Logger LOGGER = Logger.getLogger(DatabaseConnectionPool.class.getName());
    private final AtomicBoolean initialized = new AtomicBoolean(false);
    private final AtomicBoolean terminated = new AtomicBoolean(false);

    // Simulated connection pool state
    private volatile int activeConnections = 0;
    private volatile int maxConnections = 10;

    @Override
    public void initialize() throws Exception {
        if (initialized.getAndSet(true)) {
            LOGGER.info("DatabaseConnectionPool already initialized");
            return;
        }

        LOGGER.info("Initializing DatabaseConnectionPool...");

        // Simulate connection pool initialization
        Thread.sleep(100); // Simulate connection setup time

        this.activeConnections = 0;
        this.maxConnections = 10;

        LOGGER.info(String.format("DatabaseConnectionPool initialized with max %d connections",
                maxConnections));
    }

    @Override
    public void terminate() {
        if (terminated.getAndSet(true)) {
            LOGGER.info("DatabaseConnectionPool already terminated");
            return;
        }

        LOGGER.info("Terminating DatabaseConnectionPool...");

        try {
            // Simulate closing all connections
            Thread.sleep(50);
            this.activeConnections = 0;
            LOGGER.info("All database connections closed");
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            LOGGER.warning("Interrupted during connection pool termination");
        }

        LOGGER.info("DatabaseConnectionPool terminated");
    }

    @Override
    public String getResourceName() {
        return "DatabaseConnectionPool";
    }

    @Override
    public int getPriority() {
        // High priority (low number) - should be initialized first
        return 10;
    }

    /**
     * Simulates getting a connection from the pool.
     *
     * @return a simulated connection ID
     */
    public String getConnection() {
        if (!initialized.get() || terminated.get()) {
            throw new IllegalStateException("Connection pool not available");
        }

        activeConnections++;
        LOGGER.fine(String.format("Connection acquired. Active: %d/%d",
                activeConnections, maxConnections));
        return "Connection-" + System.currentTimeMillis();
    }

    /**
     * Simulates releasing a connection back to the pool.
     *
     * @param connectionId the connection ID to release
     */
    public void releaseConnection(String connectionId) {
        if (activeConnections > 0) {
            activeConnections--;
            LOGGER.fine(String.format("Connection released: %s. Active: %d/%d",
                    connectionId, activeConnections, maxConnections));
        }
    }

    public int getActiveConnections() {
        return activeConnections;
    }

    public int getMaxConnections() {
        return maxConnections;
    }
}
