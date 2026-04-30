package com.weighbarcode.scale;

import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class ScaleModelService {
    private final ScaleModelRepository repository;

    public ScaleModelService(ScaleModelRepository repository) {
        this.repository = repository;
    }

    public List<ScaleModel> listAll() {
        return repository.findAll();
    }
}
