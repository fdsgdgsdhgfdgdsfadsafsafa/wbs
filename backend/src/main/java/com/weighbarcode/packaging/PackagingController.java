package com.weighbarcode.packaging;

import com.weighbarcode.common.ApiResponse;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/packaging")
public class PackagingController {
    private final PackagingService service;
    public PackagingController(PackagingService service) { this.service = service; }

    @GetMapping("/orders")
    public ApiResponse<List<PackagingOrder>> list() {
        return ApiResponse.ok(service.listPendingOrders());
    }

    @PostMapping("/orders/{id}/submit")
    public ApiResponse<PackagingOrder> submit(@PathVariable Long id, @RequestBody SubmitRequest req) {
        return ApiResponse.ok(service.submit(id, req));
    }
}
