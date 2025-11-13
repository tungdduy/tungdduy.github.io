package com.example.demo;

import com.example.resource.Resource;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.logging.Logger;

/**
 * Example implementation of a cache service resource.
 * This demonstrates a medium-priority resource that might depend on the database.
 *
 * <p>In a real implementation, this could be Redis, Memcached, or an in-memory cache
 * with more sophisticated eviction policies and persistence.</p>
 */
public class CacheService implements Resource {

    private static final Logger LOGGER = Logger.getLogger(CacheService.class.getName());
    private final AtomicBoolean initialized = new AtomicBoolean(false);
    private final AtomicBoolean terminated = new AtomicBoolean(false);

    // Simple in-memory cache
    private ConcurrentHashMap<String, Object> cache;
    private volatile long hitCount = 0;
    private volatile long missCount = 0;

    @Override
    public void initialize() throws Exception {
        if (initialized.getAndSet(true)) {
            LOGGER.info("CacheService already initialized");
            return;
        }

        LOGGER.info("Initializing CacheService...");

        // Simulate cache initialization
        Thread.sleep(50);

        this.cache = new ConcurrentHashMap<>();
        this.hitCount = 0;
        this.missCount = 0;

        // Simulate loading some initial cache entries
        cache.put("config:app.name", "ResourceManagementSystem");
        cache.put("config:app.version", "1.0");

        LOGGER.info(String.format("CacheService initialized with %d entries", cache.size()));
    }

    @Override
    public void terminate() {
        if (terminated.getAndSet(true)) {
            LOGGER.info("CacheService already terminated");
            return;
        }

        LOGGER.info("Terminating CacheService...");

        try {
            // Log statistics before clearing
            LOGGER.info(String.format("Cache statistics - Hits: %d, Misses: %d, Hit Rate: %.2f%%",
                    hitCount, missCount, getHitRate()));

            // Clear the cache
            if (cache != null) {
                cache.clear();
                LOGGER.info("Cache cleared");
            }
        } catch (Exception e) {
            LOGGER.warning("Error during cache termination: " + e.getMessage());
        }

        LOGGER.info("CacheService terminated");
    }

    @Override
    public String getResourceName() {
        return "CacheService";
    }

    @Override
    public int getPriority() {
        // Medium priority - initialized after database but before message queue
        return 20;
    }

    /**
     * Retrieves a value from the cache.
     *
     * @param key the cache key
     * @return the cached value, or null if not found
     */
    public Object get(String key) {
        if (!initialized.get() || terminated.get()) {
            throw new IllegalStateException("CacheService not available");
        }

        Object value = cache.get(key);
        if (value != null) {
            hitCount++;
            LOGGER.fine(String.format("Cache HIT: %s", key));
        } else {
            missCount++;
            LOGGER.fine(String.format("Cache MISS: %s", key));
        }
        return value;
    }

    /**
     * Stores a value in the cache.
     *
     * @param key the cache key
     * @param value the value to cache
     */
    public void put(String key, Object value) {
        if (!initialized.get() || terminated.get()) {
            throw new IllegalStateException("CacheService not available");
        }

        cache.put(key, value);
        LOGGER.fine(String.format("Cache PUT: %s", key));
    }

    /**
     * Removes a value from the cache.
     *
     * @param key the cache key
     */
    public void evict(String key) {
        if (!initialized.get() || terminated.get()) {
            throw new IllegalStateException("CacheService not available");
        }

        cache.remove(key);
        LOGGER.fine(String.format("Cache EVICT: %s", key));
    }

    /**
     * Returns the cache hit rate as a percentage.
     *
     * @return the hit rate (0-100)
     */
    public double getHitRate() {
        long total = hitCount + missCount;
        return total == 0 ? 0.0 : (hitCount * 100.0) / total;
    }

    public long getHitCount() {
        return hitCount;
    }

    public long getMissCount() {
        return missCount;
    }

    public int getCacheSize() {
        return cache != null ? cache.size() : 0;
    }
}
