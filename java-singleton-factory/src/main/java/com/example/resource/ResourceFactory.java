package com.example.resource;

import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.logging.Level;
import java.util.logging.Logger;
import java.util.stream.Collectors;

/**
 * Factory class responsible for managing singleton resources.
 * Uses SPI (Service Provider Interface) to discover and manage resource lifecycle.
 *
 * <p>This class implements the Singleton pattern and provides thread-safe
 * initialization and termination of resources. Resources are discovered
 * using Java's ServiceLoader mechanism.</p>
 *
 * <p>Usage example:
 * <pre>{@code
 * ResourceFactory factory = ResourceFactory.getInstance();
 * factory.initialize();  // Discovers and initializes all resources
 * // ... use resources ...
 * factory.terminate();   // Cleanup all resources
 * }</pre>
 *
 * @author Resource Management System
 * @version 1.0
 */
public final class ResourceFactory {

    private static final Logger LOGGER = Logger.getLogger(ResourceFactory.class.getName());

    // Singleton instance using Bill Pugh Singleton Design
    private static class SingletonHolder {
        private static final ResourceFactory INSTANCE = new ResourceFactory();
    }

    // Thread-safe map to store singleton resource instances
    private final Map<String, Resource> resources = new ConcurrentHashMap<>();

    // State management flags
    private final AtomicBoolean initialized = new AtomicBoolean(false);
    private final AtomicBoolean terminated = new AtomicBoolean(false);

    // Lock object for synchronized blocks
    private final Object lock = new Object();

    /**
     * Private constructor to prevent instantiation.
     */
    private ResourceFactory() {
        // Private constructor for singleton
        LOGGER.info("ResourceFactory instance created");
    }

    /**
     * Returns the singleton instance of ResourceFactory.
     *
     * @return the singleton ResourceFactory instance
     */
    public static ResourceFactory getInstance() {
        return SingletonHolder.INSTANCE;
    }

    /**
     * Discovers and initializes all resources using SPI.
     * This method is thread-safe and idempotent.
     *
     * <p>Resources are discovered using {@link ServiceLoader} and initialized
     * in priority order (lower priority values first). If initialization fails
     * for any resource, it logs the error and continues with remaining resources.</p>
     *
     * @throws IllegalStateException if factory has been terminated
     */
    public void initialize() {
        if (terminated.get()) {
            throw new IllegalStateException("Cannot initialize after termination");
        }

        if (initialized.getAndSet(true)) {
            LOGGER.info("ResourceFactory already initialized, skipping...");
            return;
        }

        synchronized (lock) {
            LOGGER.info("Initializing ResourceFactory...");

            try {
                // Discover resources using SPI
                ServiceLoader<Resource> loader = ServiceLoader.load(Resource.class);
                List<Resource> discoveredResources = new ArrayList<>();

                for (Resource resource : loader) {
                    discoveredResources.add(resource);
                    LOGGER.info(String.format("Discovered resource: %s (priority: %d)",
                            resource.getResourceName(), resource.getPriority()));
                }

                if (discoveredResources.isEmpty()) {
                    LOGGER.warning("No resources discovered via SPI");
                    return;
                }

                // Sort by priority (lower values first)
                discoveredResources.sort(Comparator.comparingInt(Resource::getPriority));

                // Initialize each resource
                for (Resource resource : discoveredResources) {
                    initializeResource(resource);
                }

                LOGGER.info(String.format("ResourceFactory initialization complete. " +
                        "Initialized %d resources", resources.size()));

            } catch (Exception e) {
                LOGGER.log(Level.SEVERE, "Failed to initialize ResourceFactory", e);
                // Cleanup any partially initialized resources
                cleanup();
                initialized.set(false);
                throw new RuntimeException("ResourceFactory initialization failed", e);
            }
        }
    }

    /**
     * Initializes a single resource and stores it in the resources map.
     *
     * @param resource the resource to initialize
     */
    private void initializeResource(Resource resource) {
        String resourceName = resource.getResourceName();
        try {
            LOGGER.info(String.format("Initializing resource: %s", resourceName));
            resource.initialize();
            resources.put(resourceName, resource);
            LOGGER.info(String.format("Successfully initialized resource: %s", resourceName));
        } catch (Exception e) {
            LOGGER.log(Level.SEVERE,
                    String.format("Failed to initialize resource: %s", resourceName), e);
            // Don't stop initialization for other resources
        }
    }

    /**
     * Terminates all registered resources.
     * This method is thread-safe and idempotent.
     *
     * <p>Resources are terminated in reverse priority order (higher priority values first).
     * This ensures that dependent resources are cleaned up in the correct order.</p>
     *
     * <p>This method does not throw exceptions. Any errors during termination
     * are logged but do not prevent other resources from being terminated.</p>
     */
    public void terminate() {
        if (terminated.getAndSet(true)) {
            LOGGER.info("ResourceFactory already terminated, skipping...");
            return;
        }

        synchronized (lock) {
            LOGGER.info("Terminating ResourceFactory...");
            cleanup();
            LOGGER.info("ResourceFactory termination complete");
        }
    }

    /**
     * Internal cleanup method that terminates all resources.
     */
    private void cleanup() {
        if (resources.isEmpty()) {
            LOGGER.info("No resources to terminate");
            return;
        }

        // Sort resources by priority in reverse order for termination
        List<Resource> sortedResources = resources.values().stream()
                .sorted(Comparator.comparingInt(Resource::getPriority).reversed())
                .collect(Collectors.toList());

        for (Resource resource : sortedResources) {
            terminateResource(resource);
        }

        resources.clear();
    }

    /**
     * Terminates a single resource.
     *
     * @param resource the resource to terminate
     */
    private void terminateResource(Resource resource) {
        String resourceName = resource.getResourceName();
        try {
            LOGGER.info(String.format("Terminating resource: %s", resourceName));
            resource.terminate();
            LOGGER.info(String.format("Successfully terminated resource: %s", resourceName));
        } catch (Exception e) {
            // Log but don't throw - we want to terminate all resources
            LOGGER.log(Level.SEVERE,
                    String.format("Error terminating resource: %s", resourceName), e);
        }
    }

    /**
     * Returns a resource by name.
     *
     * @param resourceName the name of the resource
     * @return the resource instance, or null if not found
     * @throws IllegalStateException if factory is not initialized
     */
    public Resource getResource(String resourceName) {
        if (!initialized.get()) {
            throw new IllegalStateException("ResourceFactory not initialized");
        }
        return resources.get(resourceName);
    }

    /**
     * Returns an unmodifiable view of all registered resources.
     *
     * @return map of resource names to resource instances
     * @throws IllegalStateException if factory is not initialized
     */
    public Map<String, Resource> getAllResources() {
        if (!initialized.get()) {
            throw new IllegalStateException("ResourceFactory not initialized");
        }
        return Collections.unmodifiableMap(resources);
    }

    /**
     * Checks if the factory is initialized.
     *
     * @return true if initialized, false otherwise
     */
    public boolean isInitialized() {
        return initialized.get();
    }

    /**
     * Checks if the factory has been terminated.
     *
     * @return true if terminated, false otherwise
     */
    public boolean isTerminated() {
        return terminated.get();
    }

    /**
     * Registers a shutdown hook to automatically terminate resources
     * when the JVM is shutting down.
     */
    public void registerShutdownHook() {
        Runtime.getRuntime().addShutdownHook(new Thread(() -> {
            LOGGER.info("Shutdown hook triggered");
            terminate();
        }, "ResourceFactory-ShutdownHook"));
        LOGGER.info("Shutdown hook registered");
    }
}
