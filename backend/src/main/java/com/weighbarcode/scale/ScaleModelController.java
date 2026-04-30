package com.weighbarcode.scale;

import com.weighbarcode.common.ApiResponse;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/scale-models")
public class ScaleModelController {
    private final ScaleModelService service;

    public ScaleModelController(ScaleModelService service) {
        this.service = service;
    }

    @GetMapping
    public ApiResponse<List<ScaleModel>> list() {
        return ApiResponse.ok(service.listAll());
    }
}
