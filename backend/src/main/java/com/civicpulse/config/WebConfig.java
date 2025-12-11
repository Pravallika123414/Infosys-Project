package com.civicpulse.config; 
import org.springframework.context.annotation.Configuration; 
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry; 
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;
 @Configuration 
 public class WebConfig implements WebMvcConfigurer {
     @Override 
     public void addResourceHandlers(ResourceHandlerRegistry registry) { 
        registry.addResourceHandler("/uploads/**") .addResourceLocations("file:./uploads/") .setCachePeriod(3600); 
        // Swagger UI resource handlers (if using SpringDoc OpenAPI)
       registry.addResourceHandler("/swagger-ui/**") .addResourceLocations("classpath:/META-INF/resources/webjars/springfox-swagger-ui/") .resourceChain(false); } }