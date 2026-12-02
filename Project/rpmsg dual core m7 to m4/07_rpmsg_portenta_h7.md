# RPMsg — Komunikasi Dual-Core pada Arduino Portenta H7

## Ringkasan

Implementasi pertukaran data antara core M7 dan M4 untuk membagi tugas pembacaan suhu dan tampilan LCD.

## Deskripsi Project

Proyek ini menggunakan protokol RPMsg untuk membangun komunikasi antar-core pada Arduino Portenta H7. Pembagian tugas dilakukan dengan menempatkan pembacaan sensor suhu DS18B20 pada core M7, sedangkan core M4 menangani tampilan data pada LCD I2C.

Data suhu dikirim melalui komunikasi antar-core agar hasil akuisisi dapat digunakan oleh proses tampilan. Implementasi menunjukkan pertukaran data antara kedua core dan penerapan pembagian tanggung jawab dalam sistem embedded dual-core.
