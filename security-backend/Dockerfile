FROM python:3.12-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt && useradd -m appuser && mkdir /data && chown appuser /data
COPY app.py admin.html ./
USER appuser
ENV DATABASE_PATH=/data/requests.sqlite3
EXPOSE 8000
CMD ["uvicorn","app:app","--host","0.0.0.0","--port","8000"]
