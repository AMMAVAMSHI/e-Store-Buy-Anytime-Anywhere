package com.ecommerce.controller;

import com.ecommerce.dto.response.ApiResponse;
import com.ecommerce.entity.Address;
import com.ecommerce.entity.User;
import com.ecommerce.exception.BadRequestException;
import com.ecommerce.exception.ResourceNotFoundException;
import com.ecommerce.repository.AddressRepository;
import com.ecommerce.repository.UserRepository;
import com.ecommerce.util.SecurityUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/users")
@RequiredArgsConstructor
public class UserController {

    private final UserRepository userRepository;
    private final AddressRepository addressRepository;
    private final SecurityUtil securityUtil;
    private final PasswordEncoder passwordEncoder;

    @GetMapping("/profile")
    public ResponseEntity<ApiResponse<User>> getProfile() {
        return ResponseEntity.ok(ApiResponse.success(securityUtil.getCurrentUser()));
    }

    @PutMapping("/profile")
    public ResponseEntity<ApiResponse<User>> updateProfile(@RequestBody Map<String, Object> body) {
        User user = securityUtil.getCurrentUser();
        if (body.containsKey("name")) user.setName((String) body.get("name"));
        if (body.containsKey("phone")) user.setPhone((String) body.get("phone"));
        return ResponseEntity.ok(ApiResponse.success("Profile updated", userRepository.save(user)));
    }

    @PutMapping("/change-password")
    public ResponseEntity<ApiResponse<Void>> changePassword(@RequestBody Map<String, String> body) {
        User user = securityUtil.getCurrentUser();
        if (!passwordEncoder.matches(body.get("currentPassword"), user.getPassword()))
            throw new BadRequestException("Current password is incorrect");
        user.setPassword(passwordEncoder.encode(body.get("newPassword")));
        userRepository.save(user);
        return ResponseEntity.ok(ApiResponse.success("Password changed", null));
    }

    @GetMapping("/addresses")
    public ResponseEntity<ApiResponse<List<Address>>> getAddresses() {
        return ResponseEntity.ok(ApiResponse.success(addressRepository.findByUserId(securityUtil.getCurrentUserId())));
    }

    @PostMapping("/addresses")
    public ResponseEntity<ApiResponse<Address>> addAddress(@RequestBody Address address) {
        address.setUser(securityUtil.getCurrentUser());
        return ResponseEntity.ok(ApiResponse.success("Address added", addressRepository.save(address)));
    }

    @PutMapping("/addresses/{id}")
    public ResponseEntity<ApiResponse<Address>> updateAddress(@PathVariable Long id, @RequestBody Address updated) {
        Address addr = addressRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Address not found"));
        addr.setFullName(updated.getFullName());
        addr.setPhone(updated.getPhone());
        addr.setAddressLine1(updated.getAddressLine1());
        addr.setAddressLine2(updated.getAddressLine2());
        addr.setCity(updated.getCity());
        addr.setState(updated.getState());
        addr.setZipCode(updated.getZipCode());
        return ResponseEntity.ok(ApiResponse.success("Address updated", addressRepository.save(addr)));
    }

    @DeleteMapping("/addresses/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteAddress(@PathVariable Long id) {
        addressRepository.deleteById(id);
        return ResponseEntity.ok(ApiResponse.success("Address deleted", null));
    }
}
