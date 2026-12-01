# Ilhas de Calor Urbanas em São Caetano do Sul (SP)

Monitoramento e modelagem preditiva de Ilhas de Calor Urbanas (UHI) e cobertura vegetal com observação da Terra e Machine Learning.

## 1. Ideia do projeto
O projeto integra dados abertos de satélite para quantificar a relação entre a supressão de áreas verdes e a temperatura da superfície terrestre em centros urbanos.

**Problema:** a expansão urbana desordenada substitui superfícies permeáveis e vegetadas por concreto e asfalto, intensificando as ilhas de calor e o estresse térmico para a população.

**Objetivo específico:** desenvolver e avaliar um modelo `RandomForestRegressor` para estimar a Temperatura de Superfície Terrestre (LST) com base no NDVI e em características do solo urbano, representadas pelo NDBI.

## 2. Relevância para os ODS e o ecossistema espacial
O projeto contribui com o **ODS 11 (Cidades e Comunidades Sustentáveis)**, apoiando a identificação de áreas quentes e lacunas de infraestrutura verde. Oferece um fluxo de trabalho de baixo custo com dados abertos de satélite, que pode ser adaptado a outras cidades, desde que o modelo seja novamente avaliado.

## 3. Literatura
- Cavalcante, L. B. et al. (2020). [Análise de ilhas de calor e frescor utilizando-se de processamento digital de imagens: estudo de caso município de São Paulo/SP](https://doi.org/10.1590/0102-7786355000010). *Revista Brasileira de Meteorologia*, 35(esp.), 835–846. Mapeia a temperatura da superfície em um contexto urbano próximo, com imagens de 1992 e 2006.
- Chanpichaigosol, N., Chaichana, C., & Rinchumphu, D. (2025). [Urban heat island classification through alternative normalized difference vegetation index](https://doi.org/10.22034/gjesm.2025.01.04). *Global Journal of Environmental Science and Management*, 11(1), 57–76. Usa Random Forest e cenários de NDVI em Chiang Mai (Tailândia).
- Andriambololonaharisoamalala, R. R. et al. (2025). [Downscaling of Urban Land Surface Temperatures Using Geospatial Machine Learning with Landsat 8/9 and Sentinel-2 Imagery](https://doi.org/10.3390/rs17142392). *Remote Sensing*, 17(14), 2392. Refina a temperatura da superfície em Perth (Austrália), com Random Forest e krigagem; inspira novas variáveis e validação em campo.

## 4. Dados
- **Fontes (via Google Earth Engine):** Sentinel-2 para NDVI e NDBI; banda térmica do Landsat 8/9 para LST (resolução nativa de 100 m).
- **Formato:** raster (GeoTIFF) e tabela (CSV).
- **Pré-processamento:** recorte pelo limite municipal; filtragem e máscara de nuvens; remoção de água; composição por mediana; cálculo de NDVI, NDBI e LST; alinhamento em uma grade de 30 m.
- **Períodos (novembro a março):** verões (novembro a março) de 2017/18 a 2019/20, com busca até 30/03/2020, e de 2023/24 a 2025/26, com busca até 30/03/2026.

## 5. Metodologia
Machine Learning com Random Forest Regressor (scikit-learn), escolhido por permitir modelar relações não lineares sem suposições rígidas sobre a distribuição dos dados e por permitir analisar a importância das variáveis. Como o modelo pode apresentar sobreajuste, foi avaliado com validação por blocos espaciais.

## 6. Resultados e limitações
- No teste espacial, R² de 0,14, RMSE de 1,74 °C e MAE de 1,34 °C; na validação cruzada espacial, R² de 0,06 ± 0,19. O poder preditivo é baixo, com sinais de sobreajuste (R² de treino de 0,34).
- As áreas mais construídas ficaram cerca de 2,0 °C mais quentes que as mais vegetadas.
- A comparação entre os períodos não mostrou maior aquecimento onde houve perda de vegetação.
- Os resultados são associações e não provam causa.

## 7. Estrutura do projeto
```text
.
├── README.md                    # documentação do projeto
├── Projeto_1.ipynb              # preparação, modelo, avaliação e gráficos
├── script_earth_engine.js       # coleta e pré-processamento dos satélites
├── UHI_SaoCaetano_Dataset.csv   # dados usados no notebook
├── requirements.txt             # dependências em Python
├── index.html                   # página de apresentação (GitHub Pages)
├── LICENSE                      # licença do repositório
└── .gitignore
```

## 8. Instalação das dependências
**Google Colab (recomendado):** as bibliotecas usadas costumam estar instaladas. Se faltar alguma, execute em uma célula: `%pip install numpy pandas matplotlib seaborn scikit-learn joblib`.

**No computador** (requer Python 3 e Git):
```bash
git clone https://github.com/vick-vx/Project-Future-Tech-Leaders.git
cd Project-Future-Tech-Leaders
python -m venv .venv
# Windows (Prompt de Comando): .venv\Scripts\activate
# Linux/macOS: source .venv/bin/activate
pip install -r requirements.txt
```

## 9. Como executar
**No Google Colab**
1. Em **Arquivo → Fazer upload de notebook**, envie `Projeto_1.ipynb`.
2. Clique em **Executar tudo**.
3. Quando solicitado, selecione `UHI_SaoCaetano_Dataset.csv`.

**No computador**
1. Execute `jupyter notebook Projeto_1.ipynb`.
2. Na segunda célula, troque `CSV_PATH = None` por `CSV_PATH = 'UHI_SaoCaetano_Dataset.csv'` (o envio de arquivo da célula só funciona no Colab).
3. Execute todas as células, na ordem.

## 10. Como reproduzir os resultados
**A partir do CSV incluído:** siga a seção 9. São usados `random_state=42`, blocos espaciais de 0,01 grau, cerca de 20% dos blocos para teste e validação cruzada de 5 partições.

| Resultado de referência | Valor |
|---|---|
| Pontos analisados | 17.095 |
| Treino / teste | 12.980 / 4.115 |
| Melhor configuração | 100 árvores, profundidade 8, mínimo de 20 amostras por folha |
| Teste: R² / RMSE / MAE | 0,144 / 1,74 °C / 1,34 °C |
| Validação aleatória: R² | 0,265 ± 0,019 |
| Validação por blocos: R² | 0,059 ± 0,190 |

As versões das bibliotecas não estão fixadas, e os resultados podem variar entre ambientes. Em outra execução, com scikit-learn 1.9.1, a validação por blocos resultou em 0,047 ± 0,209; os valores de teste acima se mantiveram.

**Desde os dados de satélite (opcional)**
1. É necessário ter acesso ao Google Earth Engine.
2. Cole `script_earth_engine.js` no [Code Editor](https://code.earthengine.google.com/) e clique em **Run**.
3. Confira no Console se foi encontrado 1 município e quantas imagens há em cada período.
4. Na aba **Tasks**, execute as exportações do CSV e do GeoTIFF. Os arquivos vão para a pasta `Projeto_UHI_SaoCaetano` do Google Drive.

O GeoTIFF não está incluído no repositório. Os catálogos de origem podem ser atualizados, e uma nova coleta pode gerar valores diferentes.

## 11. Mapa do código
| Etapa | Onde está |
|---|---|
| Preparação dos dados | Script do Earth Engine; células 2 e 3 do notebook |
| Engenharia de características | Script (NDVI, NDBI, diferenças); células 4, 9 e 11 |
| Exploração dos dados | Células 3, 10 e 11 |
| Exploração do modelo e treinamento | Célula 5 (4 configurações de Random Forest; outros algoritmos preditivos não foram comparados) |
| Avaliação | Células 5 a 8 e 13 |

## 12. Outras informações
- **Página do projeto:** https://vick-vx.github.io/Project-Future-Tech-Leaders/ (apresenta os resultados; não executa o modelo).
- As temperaturas são da **superfície**, não do ar.
- Os cálculos de área consideram pontos de 30 m × 30 m.
- A licença do repositório não substitui os termos das fontes dos dados. Contém dados Copernicus Sentinel modificados e dados Landsat (cortesia do U.S. Geological Survey). A base de limites FAO GAUL 2015 é para uso não comercial.

## 13. Produto final: modelo de Machine Learning
Modelo `RandomForestRegressor` que estima a temperatura da **superfície** (LST) de São Caetano do Sul a partir de `NDVI_t2` e `NDBI_t2`. O repositório não inclui um arquivo do modelo salvo: ele é recriado ao executar o notebook.

### Desempenho
| Avaliação | R² | RMSE | MAE |
|---|---|---|---|
| Treino | 0,335 | 1,59 °C | 1,19 °C |
| Teste espacial | 0,144 | 1,74 °C | 1,34 °C |
| Validação por blocos (todos os dados) | 0,059 ± 0,190 | não calculado | não calculado |

Prever sempre a média do treino daria, no teste, RMSE de 1,90 °C e MAE de 1,50 °C. O ganho do modelo é modesto.

### Hiperparâmetros selecionados
`n_estimators=100`, `max_depth=8`, `min_samples_leaf=20`, `random_state=42`; os demais usam o padrão da biblioteca.

### Ajuste (tuning)
`GridSearchCV`, somente no treino, com `GroupKFold` de 5 partições (4 combinações, 20 ajustes), escolhido pelo maior R² médio.

| max_depth | min_samples_leaf | R² médio (desvio) |
|---|---|---|
| **8** | **20** | **0,044 (0,183)** |
| 8 | 5 | 0,039 (0,173) |
| sem limite | 20 | 0,026 (0,188) |
| sem limite | 5 | -0,020 (0,186) |

As diferenças entre as configurações são pequenas diante da variação entre partições.

### Exemplo de utilização
Depois de executar o notebook:
```python
novo = pd.DataFrame({'NDVI_t2': [0.10, 0.50], 'NDBI_t2': [0.15, -0.10]})
print(rf.predict(novo[FEATURES]))   # aproximadamente 42,00 e 39,93 °C
```
Os valores acima são hipotéticos e não têm temperatura observada para comparação. Três pontos do teste, sorteados com semente 42:

| NDVI | NDBI | LST observada | LST estimada | Erro absoluto |
|---|---|---|---|---|
| 0,241 | 0,020 | 41,29 °C | 40,45 °C | 0,84 °C |
| 0,111 | 0,172 | 41,95 °C | 42,08 °C | 0,13 °C |
| 0,155 | 0,162 | 40,40 °C | 41,90 °C | 1,50 °C |

Três exemplos não medem o desempenho geral. Os exemplos foram gerados com scikit-learn 1.9.1.

### Uso pretendido e limitações
Uso acadêmico e exploratório. Não prevê temperaturas futuras nem a temperatura do ar, não foi testado em outras cidades e não deve orientar sozinho decisões sobre locais específicos.
