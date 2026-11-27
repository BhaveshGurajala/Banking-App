package com.bankingapp.notification_service.controller;

import com.bankingapp.notification_service.entity.Notification;
import com.bankingapp.notification_service.repository.NotificationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/notifications")
@RequiredArgsConstructor
public class NotificationController {

    private final NotificationRepository repository;

    // The JWT is validated at the api-gateway. Notifications are looked up by the caller's account numbers.
    @GetMapping
    public ResponseEntity<List<Notification>> list(@RequestParam List<String> accounts) {
        if (accounts.isEmpty()) {
            return ResponseEntity.ok(List.of());
        }
        return ResponseEntity.ok(repository.findTop30ByAccountNumberInOrderByCreatedAtDescIdDesc(accounts));
    }

    @PutMapping("/read")
    @Transactional
    public ResponseEntity<Void> markAllRead(@RequestParam List<String> accounts) {
        if (!accounts.isEmpty()) {
            repository.markAllSeen(accounts);
        }
        return ResponseEntity.noContent().build();
    }
}
