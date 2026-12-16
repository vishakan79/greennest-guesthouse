package com.greennest.guesthouse.publicinfo.controller;

import com.greennest.guesthouse.publicinfo.dto.PublicDtos.HouseBoard;
import com.greennest.guesthouse.publicinfo.service.PublicBoardService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class PublicController {
    private final PublicBoardService service;

    public PublicController(PublicBoardService service) { this.service = service; }

    @GetMapping("/api/public/board")
    public HouseBoard board() { return service.board(); }
}
