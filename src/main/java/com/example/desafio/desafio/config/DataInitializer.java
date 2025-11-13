package com.example.desafio.desafio.config;

import com.example.desafio.desafio.dto.UsuarioRequestDTO;
import com.example.desafio.desafio.repository.UsuarioRepository;
import com.example.desafio.desafio.service.UsuarioService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
public class DataInitializer implements CommandLineRunner {

    private static final Logger logger = LoggerFactory.getLogger(DataInitializer.class);

    private final UsuarioService usuarioService;
    private final UsuarioRepository usuarioRepository;

    public DataInitializer(UsuarioService usuarioService, UsuarioRepository usuarioRepository) {
        this.usuarioService = usuarioService;
        this.usuarioRepository = usuarioRepository;
    }

    @Override
    public void run(String... args) throws Exception {
        String email = "climacobnu@gmail.com";
        String nome = "Leandro Climaco";

        // Verifica se o usuário já existe
        if (!usuarioRepository.existsByEmail(email)) {
            try {
                UsuarioRequestDTO usuarioDTO = new UsuarioRequestDTO();
                usuarioDTO.setNome(nome);
                usuarioDTO.setEmail(email);

                usuarioService.criar(usuarioDTO);
                logger.info("Usuário inicial criado com sucesso: {} ({})", nome, email);
            } catch (Exception e) {
                logger.error("Erro ao criar usuário inicial: {}", e.getMessage());
            }
        } else {
            logger.info("Usuário inicial já existe: {} ({})", nome, email);
        }
    }
}

