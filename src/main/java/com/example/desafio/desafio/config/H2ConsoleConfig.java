package com.example.desafio.desafio.config;

import jakarta.servlet.*;
import jakarta.servlet.WriteListener;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpServletResponseWrapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.web.servlet.FilterRegistrationBean;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.Ordered;
import org.springframework.stereotype.Component;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.PrintWriter;
import java.nio.charset.StandardCharsets;

@Component
@Configuration
public class H2ConsoleConfig implements Filter {

    @Value("${spring.datasource.url}")
    private String jdbcUrl;

    @Value("${spring.datasource.username}")
    private String username;

    @Value("${spring.datasource.password}")
    private String password;

    @Override
    public void doFilter(ServletRequest request, ServletResponse response, FilterChain chain)
            throws IOException, ServletException {
        HttpServletRequest httpRequest = (HttpServletRequest) request;
        HttpServletResponse httpResponse = (HttpServletResponse) response;

        if (httpRequest.getRequestURI().contains("/h2-console") && 
            httpRequest.getMethod().equals("GET") &&
            !httpRequest.getRequestURI().contains(".do") &&
            !httpRequest.getRequestURI().contains(".ico")) {
            
            // Wrapper para capturar a resposta
            ResponseWrapper wrappedResponse = new ResponseWrapper(httpResponse);
            chain.doFilter(request, wrappedResponse);
            
            String content = wrappedResponse.getContent();
            
            // Injeta script para pré-preencher os campos quando a página carregar
            String script = "<script type='text/javascript'>\n" +
                    "(function() {\n" +
                    "    function fillFields() {\n" +
                    "        var urlField = document.getElementById('url') || document.querySelector('input[name=\"url\"]');\n" +
                    "        var userField = document.getElementById('user') || document.querySelector('input[name=\"user\"]');\n" +
                    "        var passwordField = document.getElementById('password') || document.querySelector('input[name=\"password\"]');\n" +
                    "        \n" +
                    "        if (urlField && !urlField.value) {\n" +
                    "            urlField.value = '" + jdbcUrl.replace("'", "\\'") + "';\n" +
                    "        }\n" +
                    "        if (userField && !userField.value) {\n" +
                    "            userField.value = '" + username.replace("'", "\\'") + "';\n" +
                    "        }\n" +
                    "        if (passwordField && !passwordField.value) {\n" +
                    "            passwordField.value = '" + password.replace("'", "\\'") + "';\n" +
                    "        }\n" +
                    "    }\n" +
                    "    \n" +
                    "    if (document.readyState === 'loading') {\n" +
                    "        document.addEventListener('DOMContentLoaded', fillFields);\n" +
                    "    } else {\n" +
                    "        fillFields();\n" +
                    "    }\n" +
                    "    \n" +
                    "    // Tenta novamente após um pequeno delay para garantir\n" +
                    "    setTimeout(fillFields, 100);\n" +
                    "})();\n" +
                    "</script>";
            
            // Insere o script antes do </body> ou </html>
            if (content.contains("</body>")) {
                content = content.replace("</body>", script + "\n</body>");
            } else if (content.contains("</html>")) {
                content = content.replace("</html>", script + "\n</html>");
            } else {
                content += script;
            }
            
            byte[] contentBytes = content.getBytes(StandardCharsets.UTF_8);
            httpResponse.setContentLength(contentBytes.length);
            httpResponse.getOutputStream().write(contentBytes);
            httpResponse.getOutputStream().flush();
        } else {
            chain.doFilter(request, response);
        }
    }

    @Bean
    public FilterRegistrationBean<H2ConsoleConfig> h2ConsoleFilterRegistration() {
        FilterRegistrationBean<H2ConsoleConfig> registration = new FilterRegistrationBean<>();
        registration.setFilter(this);
        registration.addUrlPatterns("/h2-console/*");
        registration.setOrder(Ordered.HIGHEST_PRECEDENCE);
        return registration;
    }

    // Classe auxiliar para capturar a resposta HTML
    private static class ResponseWrapper extends HttpServletResponseWrapper {
        private final ByteArrayOutputStream outputStream = new ByteArrayOutputStream();
        private PrintWriter writer;

        public ResponseWrapper(HttpServletResponse response) {
            super(response);
        }

        @Override
        public ServletOutputStream getOutputStream() throws IOException {
            return new ServletOutputStream() {
                @Override
                public void write(int b) throws IOException {
                    outputStream.write(b);
                }

                @Override
                public void write(byte[] b) throws IOException {
                    outputStream.write(b);
                }

                @Override
                public void write(byte[] b, int off, int len) throws IOException {
                    outputStream.write(b, off, len);
                }

                @Override
                public boolean isReady() {
                    return true;
                }

                @Override
                public void setWriteListener(WriteListener listener) {
                    // Não implementado
                }
            };
        }

        @Override
        public PrintWriter getWriter() throws IOException {
            if (writer == null) {
                writer = new PrintWriter(outputStream, true, StandardCharsets.UTF_8);
            }
            return writer;
        }

        public String getContent() throws IOException {
            if (writer != null) {
                writer.flush();
            }
            return outputStream.toString(StandardCharsets.UTF_8);
        }
    }
}
