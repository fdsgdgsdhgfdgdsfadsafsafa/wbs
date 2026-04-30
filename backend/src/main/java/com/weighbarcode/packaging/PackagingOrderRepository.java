package com.weighbarcode.packaging;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface PackagingOrderRepository extends JpaRepository<PackagingOrder, Long> {
    List<PackagingOrder> findByStatus(String status);
}
