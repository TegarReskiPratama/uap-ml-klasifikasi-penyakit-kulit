# Klasifikasi Penyakit Kulit

**UAP Machine Learning · Image Data**<br>
[Tegar Reski Pratama](https://github.com/TegarReskiPratama) · Informatika, Universitas Muhammadiyah Malang

Proyek ini bertujuan membandingkan kinerja ConvNeXt-Tiny dan ResNet50 dalam mengklasifikasikan citra penyakit kulit. Analisis *Explainable Artificial Intelligence* (XAI) berfokus pada bagian citra yang memengaruhi prediksi tiap model.

Citra bersumber dari [Skin Diseases Image Dataset](https://www.kaggle.com/datasets/ismailpromus/skin-diseases-image-dataset) di Kaggle dan disimpan secara lokal di `data/`.

## Struktur proyek

| Direktori | Isi |
| --- | --- |
| [data/](data/) | Dataset lokal |
| [notebooks/](notebooks/) | Eksplorasi data dan eksperimen kedua model |
| [src/](src/) | Prapemrosesan citra, pelatihan, evaluasi, dan XAI |
| [models/](models/) | Konfigurasi dan metadata [ConvNeXt-Tiny](models/convnext_tiny/) dan [ResNet50](models/resnet50/) |
| [assets/](assets/) | [Grafik evaluasi](assets/evaluation/) dan [visualisasi XAI](assets/xai/) |
| [app/](app/) | Aplikasi web untuk prediksi citra |
| [tests/](tests/) | Pengujian kode |
