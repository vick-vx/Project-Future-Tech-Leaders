// ==========================================================
// PROJETO UHI - SÃO CAETANO DO SUL (SP)
// NDVI/NDBI (Sentinel-2, 10 m) + LST (Landsat 8/9) em dois períodos
// (3 verões cada), alinhados numa grade de 30 m.
// Saída: CSV (pixels válidos) + GeoTIFF.
// ==========================================================

// ----------------------------------------------------------
// 0. PARÂMETROS
// ----------------------------------------------------------
var CRS = 'EPSG:32723';   // UTM 23S (mesma zona do Landsat na região)
var ESCALA = 30;          // m: grade final (LST do Landsat reamostrada a 30 m)
var PASTA_DRIVE = 'Projeto_UHI_SaoCaetano';

// Cada período reúne 3 verões (nov-mar). Mais cenas = menos buracos e menos ruído.
var PERIODOS = {
  t1: {inicio: '2017-11-01', fim: '2020-03-31'},  // verões 2017/18, 2018/19, 2019/20
  t2: {inicio: '2023-11-01', fim: '2026-03-31'}   // verões 2023/24, 2024/25, 2025/26
};
// Só meses de verão (evita misturar os invernos que ficam entre os verões)
var MESES_VERAO = ee.Filter.or(
  ee.Filter.calendarRange(11, 12, 'month'),
  ee.Filter.calendarRange(1, 3, 'month'));

// ----------------------------------------------------------
// 1. ÁREA DE ESTUDO: limite municipal (não é mais um retângulo)
// ----------------------------------------------------------
// Opção A (usada aqui): FAO GAUL nível 2, filtrado por nome e estado.
// Opção B (mais precisa): importar o limite do IBGE como asset
//   (Assets > New > Shapefile upload) e trocar 'municipios' por esse asset.
var municipios = ee.FeatureCollection('FAO/GAUL/2015/level2')
  .filter(ee.Filter.eq('ADM0_NAME', 'Brazil'))
  .filter(ee.Filter.stringContains('ADM1_NAME', 'Paulo'))
  .filter(ee.Filter.stringContains('ADM2_NAME', 'Caetano'));

print('Municípios encontrados (esperado: 1):', municipios.size());
var roi = municipios.geometry();
print('Área do município em km² (esperado: ~15):', roi.area(1).divide(1e6));

Map.centerObject(roi, 13);
Map.addLayer(ee.Image().byte().paint(municipios, 0, 2), {palette: ['black']}, 'Limite municipal');

// ----------------------------------------------------------
// 2. FUNÇÃO: composição de um período (NDVI, NDBI, LST em 30 m)
// ----------------------------------------------------------
function maskS2(image) {
  var scl = image.select('SCL');
  // remove: sem dado(0), saturado(1), sombra(3), nuvem média/alta(8,9), cirrus(10)
  var limpo = scl.neq(0).and(scl.neq(1)).and(scl.neq(3))
                 .and(scl.neq(8)).and(scl.neq(9)).and(scl.neq(10));
  return image.updateMask(limpo);
}

function maskLandsat(image) {
  var qa = image.select('QA_PIXEL');
  // bits: 1 nuvem dilatada, 2 cirrus, 3 nuvem, 4 sombra de nuvem
  var limpo = qa.bitwiseAnd(1 << 1).eq(0)
    .and(qa.bitwiseAnd(1 << 2).eq(0))
    .and(qa.bitwiseAnd(1 << 3).eq(0))
    .and(qa.bitwiseAnd(1 << 4).eq(0));
  // ST_QA = incerteza da LST (K x 100); mantém pixels com incerteza < 5 K
  var confiavel = image.select('ST_QA').lt(500);
  return image.updateMask(limpo.and(confiavel));
}

function composicao(inicio, fim, sufixo) {
  // --- Sentinel-2 (10 m) ---
  var s2col = ee.ImageCollection('COPERNICUS/S2_SR_HARMONIZED')
    .filterBounds(roi)
    .filterDate(inicio, fim)
    .filter(MESES_VERAO)
    .filter(ee.Filter.lt('CLOUDY_PIXEL_PERCENTAGE', 40))
    .map(maskS2);

  var s2proj = ee.Image(s2col.first()).select('B8').projection();
  var s2med = s2col.median();

  // Máscara de água (MNDWI > 0): água distorce NDVI, NDBI e LST
  var agua = s2med.normalizedDifference(['B3', 'B11']).gt(0);
  s2med = s2med.updateMask(agua.not());

  var ndvi = s2med.normalizedDifference(['B8', 'B4']).rename('NDVI');
  var ndbi = s2med.normalizedDifference(['B11', 'B8']).rename('NDBI');

  // Agrega 10 m -> 30 m pela média (alinha com a grade do Landsat)
  function para30m(img) {
    return img.setDefaultProjection(s2proj)
      .reduceResolution({reducer: ee.Reducer.mean(), maxPixels: 64})
      .reproject({crs: CRS, scale: ESCALA});
  }

  // --- Landsat 8 + 9 (banda termal ST_B10) ---
  var lsCol = ee.ImageCollection('LANDSAT/LC08/C02/T1_L2')
    .merge(ee.ImageCollection('LANDSAT/LC09/C02/T1_L2'))
    .filterBounds(roi)
    .filterDate(inicio, fim)
    .filter(MESES_VERAO)
    .filter(ee.Filter.lt('CLOUD_COVER', 70))   // a máscara por pixel cuida do resto
    .map(maskLandsat);

  var lst = lsCol.select('ST_B10').median()
    .multiply(0.00341802).add(149.0).subtract(273.15)   // Kelvin -> °C
    .rename('LST')
    .reproject({crs: CRS, scale: ESCALA});

  print('Período ' + sufixo + ' | imagens Sentinel-2:', s2col.size(),
        '| imagens Landsat:', lsCol.size());

  return ee.Image.cat([para30m(ndvi), para30m(ndbi), lst])
    .rename(['NDVI_' + sufixo, 'NDBI_' + sufixo, 'LST_' + sufixo]);
}

// ----------------------------------------------------------
// 3. COMPOSIÇÕES, DIFERENÇAS E DATASET
// ----------------------------------------------------------
var p1 = composicao(PERIODOS.t1.inicio, PERIODOS.t1.fim, 't1');
var p2 = composicao(PERIODOS.t2.inicio, PERIODOS.t2.fim, 't2');

var dNDVI = p2.select('NDVI_t2').subtract(p1.select('NDVI_t1')).rename('dNDVI');
var dLST  = p2.select('LST_t2').subtract(p1.select('LST_t1')).rename('dLST');

var dataset = ee.Image.cat([p1, p2, dNDVI, dLST, ee.Image.pixelLonLat()])
  .clip(roi);

// ----------------------------------------------------------
// 4. VISUALIZAÇÃO
// ----------------------------------------------------------
var visNDVI = {min: -0.1, max: 0.8, palette: ['#d73027', '#fee08b', '#1a9850']};
var visLST  = {min: 34, max: 50, palette: ['#313695', '#ffffbf', '#a50026']};

Map.addLayer(dataset.select('NDVI_t2'), visNDVI, 'NDVI verão atual');
Map.addLayer(dataset.select('LST_t1'), visLST, 'LST verão referência (°C)', false);
Map.addLayer(dataset.select('LST_t2'), visLST, 'LST verão atual (°C)');
Map.addLayer(dataset.select('dNDVI'),
  {min: -0.3, max: 0.3, palette: ['#b2182b', '#f7f7f7', '#1a9850']},
  'Variação de NDVI (t2 - t1)', false);

// ----------------------------------------------------------
// 5. AMOSTRAGEM: todos os pixels válidos da grade de 30 m
// ----------------------------------------------------------
var amostras = dataset.sample({
  region: roi,
  projection: ee.Projection(CRS).atScale(ESCALA),
  dropNulls: true,      // descarta pixels mascarados em qualquer período
  geometries: false     // lon/lat já vão como colunas (pixelLonLat)
});
print('Pixels válidos exportados (reporte este n na metodologia):', amostras.size());

// ----------------------------------------------------------
// 6. EXPORTAÇÕES PARA O GOOGLE DRIVE
// ----------------------------------------------------------
Export.table.toDrive({
  collection: amostras,
  description: 'UHI_SaoCaetano_Dataset',
  fileFormat: 'CSV',
  folder: PASTA_DRIVE,
  selectors: ['NDVI_t1', 'NDBI_t1', 'LST_t1',
              'NDVI_t2', 'NDBI_t2', 'LST_t2',
              'dNDVI', 'dLST', 'longitude', 'latitude']
});

Export.image.toDrive({
  image: dataset.select(['NDVI_t1', 'NDBI_t1', 'LST_t1',
                         'NDVI_t2', 'NDBI_t2', 'LST_t2',
                         'dNDVI', 'dLST']).toFloat(),
  description: 'UHI_SaoCaetano_Raster',
  folder: PASTA_DRIVE,
  region: roi,
  crs: CRS,
  scale: ESCALA,
  maxPixels: 1e9
});

// 7. CONTROLE: contagem de pixels (esperado: 'válidos' próximo do 'total')
var total = ee.Image.constant(1).clip(roi).reduceRegion({
  reducer: ee.Reducer.count(), geometry: roi, scale: 30, crs: CRS, maxPixels: 1e9});
var validos = dataset.select(['NDVI_t1', 'NDBI_t1', 'LST_t1', 'NDVI_t2', 'NDBI_t2', 'LST_t2'])
  .reduceRegion({reducer: ee.Reducer.count(), geometry: roi, scale: 30, crs: CRS, maxPixels: 1e9});
print('Total de pixels de 30 m na área:', total.get('constant'));
print('Pixels válidos por banda:', validos);