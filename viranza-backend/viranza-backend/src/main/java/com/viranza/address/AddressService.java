package com.viranza.address;

import com.viranza.exception.ResourceNotFoundException;
import com.viranza.user.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class AddressService {
    private final AddressRepository repo;
    private final UserService userService;

    public List<Address> getAll(Long userId) {
        return repo.findByUserIdOrderByDefaultAddressDesc(userId);
    }

    public Address getByIdAndUser(Long id, Long userId) {
        return repo.findByIdAndUserId(id, userId)
                .orElseThrow(() -> ResourceNotFoundException.of("Address", id));
    }

    @Transactional
    public Address create(Long userId, Address req) {
        req.setUser(userService.getById(userId));
        if (req.isDefaultAddress()) clearExistingDefault(userId);
        return repo.save(req);
    }

    @Transactional
    public void delete(Long id, Long userId) {
        Address addr = getByIdAndUser(id, userId);
        repo.delete(addr);
    }

    private void clearExistingDefault(Long userId) {
        repo.findByUserIdAndDefaultAddressTrue(userId).ifPresent(a -> {
            a.setDefaultAddress(false);
            repo.save(a);
        });
    }
}
