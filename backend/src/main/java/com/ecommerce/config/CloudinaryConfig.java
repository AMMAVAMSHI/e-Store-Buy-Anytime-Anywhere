package com.ecommerce.config;

import com.cloudinary.Cloudinary;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.HashMap;
import java.util.Map;

@Configuration
@Slf4j
public class CloudinaryConfig {

    @Value("${cloudinary.cloud-name:your_cloud_name}")
    private String cloudName;
    @Value("${cloudinary.api-key:your_api_key}")
    private String apiKey;
    @Value("${cloudinary.api-secret:your_api_secret}")
    private String apiSecret;

    @Bean
    public Cloudinary cloudinary() {
        if ("your_cloud_name".equals(cloudName) || cloudName == null || cloudName.isBlank()) {
            log.warn("Cloudinary not configured — image upload via Cloudinary is disabled. " +
                     "Set cloudinary.cloud-name/api-key/api-secret in application.properties to enable.");
            return null;
        }
        Map<String, String> config = new HashMap<>();
        config.put("cloud_name", cloudName);
        config.put("api_key", apiKey);
        config.put("api_secret", apiSecret);
        log.info("Cloudinary configured for cloud: {}", cloudName);
        return new Cloudinary(config);
    }
}
