package com.viranza.address;

import com.viranza.common.ApiResponse;
import com.viranza.config.JwtAuthenticationFilter.AuthenticatedUser;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Tag(name = "Addresses")
@RestController
@RequestMapping("/addresses")
@RequiredArgsConstructor
public class AddressController {
    private final AddressService service;

    @GetMapping
    public ResponseEntity<ApiResponse<List<Address>>> list(@AuthenticationPrincipal AuthenticatedUser user) {
        return ResponseEntity.ok(ApiResponse.ok(service.getAll(user.id())));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<Address>> create(@AuthenticationPrincipal AuthenticatedUser user,
                                                        @RequestBody Address req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok(service.create(user.id(), req)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> delete(@AuthenticationPrincipal AuthenticatedUser user,
                                                     @PathVariable Long id) {
        service.delete(id, user.id());
        return ResponseEntity.ok(ApiResponse.message("Address deleted"));
    }
}
