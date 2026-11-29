# Ilhas de Calor Urbanas em São Caetano do Sul (SP)

Monitoramento e modelagem preditiva de Ilhas de Calor Urbanas (UHI) e cobertura vegetal com observação da Terra e Machine Learning.

## 1. Ideia do projeto
O projeto integra dados abertos de satélite para quantificar a relação entre a supressão de áreas verdes e a temperatura da superfície terrestre em centros urbanos.

**Problema:** a expansão urbana desordenada substitui superfícies permeáveis e vegetadas por concreto e asfalto, intensificando as ilhas de calor e o estresse térmico para a população.

**Objetivo específico:** desenvolver e avaliar um modelo `RandomForestRegressor` para estimar a Temperatura de Superfície Terrestre (LST) com base no NDVI e em características do solo urbano, representadas pelo NDBI.

## 2. Relevância para os ODS e o ecossistema espacial
O projeto contribui com o **ODS 11 (Cidades e Comunidades Sustentáveis)**, apoiando a identificação de áreas quentes e lacunas de infraestrutura verde. Oferece um fluxo de trabalho de baixo custo com dados abertos de satélite, que pode ser adaptado a outras cidades, desde que o modelo seja novamente avaliado.

## 3. Literatura
- Sobczyk, O., & Grzelak, M. (2026). Detection of Surface Urban Heat Islands in Warsaw. *Sustainability*. **[CONFERIR título completo, volume, número e conteúdo]**
- Chanpichaigosol, N., Chaichana, C., & Rinchumphu, D. (2025). Urban heat island classification through alternative normalized difference vegetation index. *Global Journal of Environmental Science and Management*, 11(1), 57–76. https://doi.org/10.22034/gjesm.2025.01.04. Aborda a relação não linear entre NDVI e temperatura da superfície em Chiang Mai (Tailândia), utilizando Random Forest.

## 4. Dados
- **Fontes (via Google Earth Engine):** Sentinel-2 para NDVI e NDBI; banda térmica do Landsat 8/9 para LST (resolução nativa de 100 m).
- **Formato:** raster (GeoTIFF) e tabela (CSV).
- **Pré-processamento:** recorte pelo limite municipal; filtragem e máscara de nuvens; remoção de água; composição por mediana; cálculo de NDVI, NDBI e LST; alinhamento em uma grade de 30 m.
- **Períodos (novembro a março):** 2017/18 a 2019/20 e 2023/24 a 2025/26, sem o dia 31/03 no fim de cada período.

## 5. Metodologia
Machine Learning com Random Forest Regressor (scikit-learn), escolhido por permitir modelar relações não lineares sem suposições rígidas sobre a distribuição dos dados e por permitir analisar a importância das variáveis. Como o modelo pode apresentar sobreajuste, foi avaliado com validação por blocos espaciais.

## 6. Resultados e limitações
- No teste espacial, R² de 0,14 e RMSE de 1,74 °C; na validação cruzada espacial, R² de 0,06 ± 0,19. O poder preditivo é baixo, com sinais de sobreajuste (R² de treino de 0,34).
- As áreas mais construídas ficaram cerca de 2,0 °C mais quentes que as mais vegetadas.
- A comparação entre os períodos não mostrou maior aquecimento onde houve perda de vegetação.
- Os resultados são associações e não provam causa.

## Arquivos e como executar
1. O script `script_earth_engine.js`, executado no [Earth Engine Code Editor](https://code.earthengine.google.com/), exporta o CSV e o GeoTIFF pela aba *Tasks*.
2. Abra o notebook `.ipynb` no Google Colab, clique em **Executar tudo** e envie `UHI_SaoCaetano_Dataset.csv`.
