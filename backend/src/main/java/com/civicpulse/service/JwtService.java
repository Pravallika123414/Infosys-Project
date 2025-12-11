package com.civicpulse.service;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm; 
import io.jsonwebtoken.security.Keys; 
import org.springframework.stereotype.Service; 
import javax.crypto.SecretKey; 
import java.util.Date; 
@Service 
public class JwtService {
     private final SecretKey secretKey = Keys.secretKeyFor(SignatureAlgorithm.HS256);
    private final long expiration = 86400000; // 24 hours
    public String generateToken(String email) {
         return Jwts.builder() 
         .setSubject(email) 
         .setIssuedAt(new Date()) 
         .setExpiration(new Date(System.currentTimeMillis() + expiration)) 
         .signWith(secretKey) .compact();
          }
           public String extractEmail(String token) 
           {
             return Jwts.parserBuilder() 
             .setSigningKey(secretKey) .build() 
             .parseClaimsJws(token) .getBody() .getSubject();
              } 
              public boolean validateToken(String token, String email) {
                 final String extractedEmail = extractEmail(token);
                  return (extractedEmail.equals(email) && !isTokenExpired(token));
                   }
     private boolean isTokenExpired(String token) 
     {
         return Jwts.parserBuilder() 
         .setSigningKey(secretKey) .build() .parseClaimsJws(token) .getBody() .getExpiration() .before(new Date());
          } }