package com.ecommerce.config;

import com.ecommerce.entity.Cart;
import com.ecommerce.entity.Role;
import com.ecommerce.entity.User;
import com.ecommerce.repository.CartRepository;
import com.ecommerce.repository.RoleRepository;
import com.ecommerce.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashSet;
import java.util.Set;

@Component
@RequiredArgsConstructor
@Slf4j
public class DataInitializer implements CommandLineRunner {

    private final RoleRepository roleRepository;
    private final UserRepository userRepository;
    private final CartRepository cartRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    @Transactional
    public void run(String... args) throws Exception {
        // Ensure roles exist
        Role userRole = roleRepository.findByName("ROLE_USER")
                .orElseGet(() -> roleRepository.save(Role.builder().name("ROLE_USER").build()));
        Role adminRole = roleRepository.findByName("ROLE_ADMIN")
                .orElseGet(() -> roleRepository.save(Role.builder().name("ROLE_ADMIN").build()));

        userRepository.findByEmail("admin@shopease.com").ifPresentOrElse(admin -> {
            // Always ensure admin has correct password, roles, and is active
            boolean dirty = false;
            if (!passwordEncoder.matches("admin123", admin.getPassword())) {
                admin.setPassword(passwordEncoder.encode("admin123")); dirty = true;
                log.info("Admin password reset to admin123");
            }
            if (!admin.isActive()) {
                admin.setActive(true); dirty = true;
            }
            Set<Role> roles = new HashSet<>(admin.getRoles());
            if (!roles.contains(adminRole)) { roles.add(adminRole); admin.setRoles(roles); dirty = true; }
            if (!roles.contains(userRole))  { roles.add(userRole);  admin.setRoles(roles); dirty = true; }
            if (dirty) userRepository.save(admin);
            log.info("✅ Admin ready: admin@shopease.com / admin123");
        }, () -> {
            Set<Role> roles = new HashSet<>();
            roles.add(adminRole);
            roles.add(userRole);
            User admin = User.builder()
                    .name("Admin")
                    .email("admin@shopease.com")
                    .password(passwordEncoder.encode("admin123"))
                    .active(true)
                    .emailVerified(true)
                    .roles(roles)
                    .build();
            admin = userRepository.save(admin);
            // Create cart for admin user
            if (cartRepository.findByUserId(admin.getId()).isEmpty()) {
                cartRepository.save(Cart.builder().user(admin).build());
            }
            log.info("✅ Admin created: admin@shopease.com / admin123");
        });
    }
}
