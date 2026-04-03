package com.adaptivebrowser.controller;

import com.adaptivebrowser.model.CommandHistory;
import com.adaptivebrowser.service.HistoryService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/history")
public class HistoryController {

    private final HistoryService historyService;

    public HistoryController(HistoryService historyService) {
        this.historyService = historyService;
    }

    @GetMapping
    public List<CommandHistory> list() {
        return historyService.findAll();
    }

    @PostMapping
    public CommandHistory save(@RequestBody CommandHistory entry) {
        return historyService.save(entry);
    }
}

