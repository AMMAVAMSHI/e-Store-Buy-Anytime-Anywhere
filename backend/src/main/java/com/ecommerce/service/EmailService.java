package com.ecommerce.service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;

@Service
@Slf4j
public class EmailService {

    @Autowired(required = false)
    private JavaMailSender mailSender;

    @Value("${spring.mail.username:noreply@shopease.com}")
    private String fromEmail;

    @Async
    public void sendPasswordResetEmail(String to, String token) {
        if (mailSender == null) { log.warn("Mail not configured — skipping password reset email"); return; }
        try {
            SimpleMailMessage msg = new SimpleMailMessage();
            msg.setFrom(fromEmail);
            msg.setTo(to);
            msg.setSubject("ShopEase — Password Reset");
            msg.setText("Reset your password:\n\nhttp://localhost:3000/reset-password?token=" + token
                    + "\n\nExpires in 1 hour.");
            mailSender.send(msg);
        } catch (Exception e) { log.error("Failed to send password reset email: {}", e.getMessage()); }
    }

    @Async
    public void sendOrderConfirmation(String to, String orderNumber, BigDecimal total) {
        if (mailSender == null) { log.warn("Mail not configured — skipping order confirmation email"); return; }
        try {
            SimpleMailMessage msg = new SimpleMailMessage();
            msg.setFrom(fromEmail);
            msg.setTo(to);
            msg.setSubject("ShopEase — Order Confirmed: " + orderNumber);
            msg.setText("Your order " + orderNumber + " has been placed!\n\nTotal: ₹" + total
                    + "\n\nTrack: http://localhost:3000/orders");
            mailSender.send(msg);
        } catch (Exception e) { log.error("Failed to send order confirmation email: {}", e.getMessage()); }
    }

    @Async
    public void sendShippingUpdate(String to, String orderNumber, String status) {
        if (mailSender == null) { log.warn("Mail not configured — skipping shipping update email"); return; }
        try {
            SimpleMailMessage msg = new SimpleMailMessage();
            msg.setFrom(fromEmail);
            msg.setTo(to);
            msg.setSubject("ShopEase — Order Update: " + orderNumber);
            msg.setText("Your order " + orderNumber + " status: " + status);
            mailSender.send(msg);
        } catch (Exception e) { log.error("Failed to send shipping update email: {}", e.getMessage()); }
    }
}
