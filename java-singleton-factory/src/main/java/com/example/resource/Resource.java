package com.example.resource;

/**
 * Interface for managed resources with lifecycle methods.
 * Implementations should be registered via SPI (Service Provider Interface).
 *
 * <p>Each resource is managed as a singleton by the ResourceFactory.
 * Implementations must be thread-safe and idempotent for both initialize()
 * and terminate() methods.</p>
 *
 * @author Resource Management System
 * @version 1.0
 */
public interface Resource {

    /**
     * Initializes the resource. This method is called once when the
     * ResourceFactory discovers and initializes all resources.
     *
     * <p>Implementation should:
     * <ul>
     *   <li>Be thread-safe</li>
     *   <li>Be idempotent (safe to call multiple times)</li>
     *   <li>Handle exceptions gracefully</li>
     *   <li>Initialize any required connections, pools, or dependencies</li>
     * </ul>
     *
     * @throws Exception if initialization fails
     */
    void initialize() throws Exception;

    /**
     * Terminates and releases all resources. This method is called when
     * the ResourceFactory is shutting down.
     *
     * <p>Implementation should:
     * <ul>
     *   <li>Be thread-safe</li>
     *   <li>Be idempotent (safe to call multiple times)</li>
     *   <li>Release all acquired resources (connections, files, threads, etc.)</li>
     *   <li>Not throw exceptions (catch and log internally)</li>
     * </ul>
     */
    void terminate();

    /**
     * Returns a unique name for this resource.
     * Used for logging and identification purposes.
     *
     * @return the resource name
     */
    String getResourceName();

    /**
     * Returns the initialization priority. Lower values are initialized first.
     * Default priority is 100.
     *
     * <p>Use this to control initialization order when resources have dependencies.
     * For example, a database connection pool might have priority 10, while
     * a cache that depends on it might have priority 20.</p>
     *
     * @return the priority value (lower = higher priority)
     */
    default int getPriority() {
        return 100;
    }
}
