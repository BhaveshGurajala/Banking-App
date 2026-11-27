package com.bankingapp.notification_service.listener;

import com.bankingapp.notification_service.entity.Notification;
import com.bankingapp.notification_service.repository.NotificationRepository;
import lombok.RequiredArgsConstructor;
import com.bankingapp.notification_service.event.TransactionCompletedEvent;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
@Slf4j
public class TransactionEventListener {

    private final NotificationRepository repository;

    @KafkaListener(topics = "transaction-events", groupId = "notification-group")
    public void handleTransactionEvent(TransactionCompletedEvent event) {
        if (!"SUCCESS".equals(event.getStatus())) {
            return;
        }
        String message = buildNotificationMessage(event);
        repository.save(Notification.builder()
                .accountNumber(event.getAccountNumber())
                .type(event.getTransactionType())
                .message(message)
                .amount(event.getAmount())
                .build());
        log.info("NOTIFICATION -> account {}: {}", event.getAccountNumber(), message);
    }

    private String buildNotificationMessage(TransactionCompletedEvent event) {
        return switch (event.getTransactionType()) {
            case "DEPOSIT" -> "Your account was credited with ₹" + event.getAmount();
            case "WITHDRAWAL" -> "₹" + event.getAmount() + " was withdrawn from your account";
            case "TRANSFER_OUT" -> "₹" + event.getAmount() + " was sent from your account";
            case "TRANSFER_IN" -> "₹" + event.getAmount() + " was received in your account";
            default -> "A transaction occurred on your account";
        };
    }
}