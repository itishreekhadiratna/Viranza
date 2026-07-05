package com.viranza.config;

import org.springframework.cache.CacheManager;
import org.springframework.cache.annotation.EnableCaching;
import org.springframework.cache.concurrent.ConcurrentMapCacheManager;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;

/**
 * In-memory cache manager used only under the {@code local} profile, so the
 * application can run without a Redis server while preserving the exact same
 * {@code @Cacheable}/{@code @CacheEvict} semantics used in production (Redis).
 */
@Configuration
@EnableCaching
@Profile("local")
public class LocalCacheConfig {

    @Bean
    public CacheManager cacheManager() {
        return new ConcurrentMapCacheManager("products", "trending", "categories");
    }
}
