package com.bankingapp.notification_service.repository;

import com.bankingapp.notification_service.entity.Notification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.List;

public interface NotificationRepository extends JpaRepository<Notification, Long> {

    List<Notification> findTop30ByAccountNumberInOrderByCreatedAtDescIdDesc(Collection<String> accountNumbers);

    @Modifying
    @Query("update Notification n set n.seen = true where n.accountNumber in :accounts and n.seen = false")
    int markAllSeen(@Param("accounts") Collection<String> accounts);
}
