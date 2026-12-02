# Greenhouse IoT — Monitoring Lingkungan dan Kondisi Tanah

## Ringkasan

Pengembangan perangkat IoT berbasis ESP32 untuk memantau suhu, kelembapan, cahaya, dan kelembapan tanah pada greenhouse serta kontrol langsung aktuator

## Deskripsi Project

project ini mengintegrasikan ESP32 dengan sensor DHT22, LDR, dan soil moisture untuk mengamati kondisi lingkungan greenhouse. Data yang dibaca mencakup suhu dan kelembapan udara, kondisi pencahayaan, serta kelembapan tanah yang di gunakan untuk mengontrol pompo air dan kipas untuk menjaga suhu, dan kelembapan udara serta tanah secara otomatis. selain itu peraengkat ini juga menggunakan ldr untuk mendeteksi cahaya yang diterima oleh tanaman, jika sudah malam maka sensor mendeteksi kurangnya cahaya dan akan menyalakan lampi

data base disimpan di firebase 
deploy netlyfy
web react vite typescript
fungsi web untuk monitoring serta kontrol aktuator secara langsung