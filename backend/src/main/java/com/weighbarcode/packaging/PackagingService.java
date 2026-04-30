package com.weighbarcode.packaging;

import org.springframework.stereotype.Service;
import java.time.Instant;
import java.util.List;

@Service
public class PackagingService {
    private final PackagingOrderRepository repo;
    public PackagingService(PackagingOrderRepository repo) { this.repo = repo; }

    public List<PackagingOrder> listPendingOrders() { return repo.findByStatus("PENDING"); }

    public PackagingOrder submit(Long orderId, SubmitRequest req) {
        PackagingOrder order = repo.findById(orderId)
            .orElseThrow(() -> new RuntimeException("Order not found: " + orderId));
        order.setActualWeight(req.actualWeight());
        order.setClientId(req.clientId());
        order.setStatus("COMPLETED");
        order.setCompletedAt(Instant.now());
        return repo.save(order);
    }
}
