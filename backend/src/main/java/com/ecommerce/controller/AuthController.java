package com.ecommerce.controller;

import com.ecommerce.config.DataInitializer;
import com.ecommerce.dto.request.LoginRequest;
import com.ecommerce.dto.request.RegisterRequest;
import com.ecommerce.dto.response.ApiResponse;
import com.ecommerce.dto.response.AuthResponse;
import com.ecommerce.service.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;
    private final DataInitializer dataInitializer;

    @PostMapping("/register")
    public ResponseEntity<ApiResponse<AuthResponse>> register(@Valid @RequestBody RegisterRequest request) {
        return ResponseEntity.ok(ApiResponse.success("Registered successfully", authService.register(request)));
    }

    @PostMapping("/login")
    public ResponseEntity<ApiResponse<AuthResponse>> login(@Valid @RequestBody LoginRequest request) {
        return ResponseEntity.ok(ApiResponse.success("Login successful", authService.login(request)));
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<ApiResponse<Void>> forgotPassword(@RequestParam String email) {
        authService.forgotPassword(email);
        return ResponseEntity.ok(ApiResponse.success("Reset email sent (if email exists)", null));
    }

    @PostMapping("/reset-password")
    public ResponseEntity<ApiResponse<Void>> resetPassword(@RequestParam String token,
                                                            @RequestParam String newPassword) {
        authService.resetPassword(token, newPassword);
        return ResponseEntity.ok(ApiResponse.success("Password reset successful", null));
    }

    /**
     * Emergency endpoint — re-creates/repairs admin user.
     * POST http://localhost:8081/api/auth/init
     * Call this if admin login fails after first run.
     */
    @PostMapping("/init")
    public ResponseEntity<ApiResponse<String>> reinitialize() {
        try {
            dataInitializer.run();
            return ResponseEntity.ok(ApiResponse.success("Admin initialized", "admin@shopease.com / admin123"));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error("Init failed: " + e.getMessage()));
        }
    }
}
