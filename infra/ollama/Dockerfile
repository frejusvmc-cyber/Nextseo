FROM ollama/ollama:latest
ENV OLLAMA_HOST=0.0.0.0
EXPOSE 11434
COPY start.sh /start.sh
RUN chmod +x /start.sh
ENTRYPOINT ["/start.sh"]
