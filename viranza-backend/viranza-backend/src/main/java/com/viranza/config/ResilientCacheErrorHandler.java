package com.viranza.config;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.cache.Cache;
import org.springframework.cache.interceptor.CacheErrorHandler;

/**
 * Makes caching fault-tolerant. When the cache backend (Redis) is unreachable,
 * cache read/write/evict/clear failures are logged and swallowed instead of being
 * propagated. The annotated method then falls through to its normal execution
 * (reading/writing MySQL), so Redis is purely an optional performance layer — its
 * absence degrades gracefully to "no cache" and never causes an HTTP 500.
 */
public class ResilientCacheErrorHandler implements CacheErrorHandler {

    private static final Logger log = LoggerFactory.getLogger(ResilientCacheErrorHandler.class);

    @Override
    public void handleCacheGetError(RuntimeException exception, Cache cache, Object key) {
        log.warn("Cache GET failed on '{}' (key={}); bypassing cache and reading from the datastore. Cause: {}",
                cache.getName(), key, exception.getMessage());
    }

    @Override
    public void handleCachePutError(RuntimeException exception, Cache cache, Object key, Object value) {
        log.warn("Cache PUT failed on '{}' (key={}); value not cached. Cause: {}",
                cache.getName(), key, exception.getMessage());
    }

    @Override
    public void handleCacheEvictError(RuntimeException exception, Cache cache, Object key) {
        log.warn("Cache EVICT failed on '{}' (key={}). Cause: {}",
                cache.getName(), key, exception.getMessage());
    }

    @Override
    public void handleCacheClearError(RuntimeException exception, Cache cache) {
        log.warn("Cache CLEAR failed on '{}'. Cause: {}", cache.getName(), exception.getMessage());
    }
}
