package com.weighbarcode.packaging;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.*;
import org.mockito.junit.jupiter.MockitoExtension;
import java.util.List;
import java.util.Optional;
import static org.assertj.core.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class PackagingServiceTest {
    @Mock PackagingOrderRepository repo;
    @InjectMocks PackagingService service;

    @Test
    void listOrders_returnsPendingOrders() {
        PackagingOrder o = new PackagingOrder();
        o.setId(1L);
        o.setProductName("产品A");
        o.setStatus("PENDING");
        when(repo.findByStatus("PENDING")).thenReturn(List.of(o));

        List<PackagingOrder> result = service.listPendingOrders();
        assertThat(result).hasSize(1);
        assertThat(result.get(0).getProductName()).isEqualTo("产品A");
    }

    @Test
    void submit_validOrder_marksCompleted() {
        PackagingOrder o = new PackagingOrder();
        o.setId(1L);
        o.setStatus("PENDING");
        when(repo.findById(1L)).thenReturn(Optional.of(o));
        when(repo.save(any())).thenAnswer(i -> i.getArgument(0));

        SubmitRequest req = new SubmitRequest("PACK-01", 12.35);
        PackagingOrder result = service.submit(1L, req);

        assertThat(result.getStatus()).isEqualTo("COMPLETED");
        assertThat(result.getActualWeight()).isEqualTo(12.35);
    }

    @Test
    void submit_notFound_throwsException() {
        when(repo.findById(99L)).thenReturn(Optional.empty());
        assertThatThrownBy(() -> service.submit(99L, new SubmitRequest("X", 0.0)))
            .isInstanceOf(RuntimeException.class);
    }
}
