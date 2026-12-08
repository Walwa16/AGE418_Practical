/*******************************************************************************
 * AGE 418 - SENSORS AND CONTROLS FOR PRECISION AGRICULTURE
 * PRACTICAL ASSIGNMENT 1
 *
 * SECTION 1.3: VEGETATION INDEX COMPUTATION AND ANALYSIS
 *
 * TITLE:
 * Integrated Sentinel-1 and Sentinel-2 Remote Sensing for Assessing
 * Seasonal Cropping Patterns, Vegetation Dynamics and Climate-Crop
 * Interactions in Kondoa and Bahi Districts, Dodoma Region, Tanzania.
 *
 * STUDY AREA:
 * Kondoa and Bahi Districts, Dodoma Region, Tanzania.
 *
 * ANALYSIS PERIOD:
 * Sentinel-1: 2016-2026
 * Sentinel-2: 2017-2026
 *
 * AUTHOR:
 * W. W. Kusekwa
 *
 * PROCESSING APPROACH:
 * - Annual Sentinel-2 median composites.
 * - Nine vegetation indices.
 * - Three supporting optical indicators.
 * - Independent annual optical exports.
 * - Annual Sentinel-1 median composites.
 * - Radar vegetation indicators.
 * - District-level statistical comparison.
 *
 * IMPORTANT:
 * 2026 is an incomplete year.
 *******************************************************************************/


// ============================================================================
// STEP 1: STUDY AREA
// ============================================================================

// Load the prepared study-area wards.
var wards = ee.FeatureCollection(
  'projects/vegetation-analysis-dodoma/assets/study_area_wards'
);

// Extract Kondoa wards.
var kondoaWards = wards.filter(
  ee.Filter.eq('DISTRICT', 'Kondoa')
);

// Extract Bahi wards.
var bahiWards = wards.filter(
  ee.Filter.eq('DISTRICT', 'Bahi')
);

// Create district geometries.
var kondoaGeometry = kondoaWards.geometry();

var bahiGeometry = bahiWards.geometry();

var studyArea = wards.geometry();

// Create district feature collection.
var districts = ee.FeatureCollection([
  ee.Feature(kondoaGeometry, {
    'DISTRICT': 'Kondoa'
  }),

  ee.Feature(bahiGeometry, {
    'DISTRICT': 'Bahi'
  })
]);

// Display study-area information.
print('================================================');
print('SECTION 1.3: STUDY AREA');
print('================================================');

print('Total wards:', wards.size());

print('Kondoa wards:', kondoaWards.size());

print('Bahi wards:', bahiWards.size());

// Display boundaries.
Map.centerObject(studyArea, 8);

Map.addLayer(
  kondoaGeometry,
  { color: 'red' },
  'Kondoa District'
);

Map.addLayer(
  bahiGeometry,
  { color: 'blue' },
  'Bahi District'
);


// ============================================================================
// STEP 2: ANALYSIS PERIOD
// ============================================================================

// Define Sentinel-2 years.
var opticalStartYear = 2017;

var opticalEndYear = 2026;

// Define Sentinel-1 years.
var radarStartYear = 2016;

var radarEndYear = 2026;

print('================================================');
print('ANALYSIS PERIOD');
print('================================================');

print(
  'Sentinel-2 years:',
  ee.List.sequence(opticalStartYear, opticalEndYear)
);

print(
  'Sentinel-1 years:',
  ee.List.sequence(radarStartYear, radarEndYear)
);

print('Note: 2026 is incomplete.');


// ============================================================================
// STEP 3: SENTINEL-2 DATA ACQUISITION
// ============================================================================

// Load Sentinel-2 Surface Reflectance Harmonized.
var sentinel2 = ee.ImageCollection(
  'COPERNICUS/S2_SR_HARMONIZED'
)
  .filterBounds(studyArea)
  .filterDate('2017-01-01', '2027-01-01')
  .filter(
    ee.Filter.lt('CLOUDY_PIXEL_PERCENTAGE', 80)
  );

print('================================================');
print('SENTINEL-2 DATA ACQUISITION');
print('================================================');

print('Total Sentinel-2 images:', sentinel2.size());


// ============================================================================
// STEP 4: SENTINEL-2 CLOUD AND SHADOW MASKING
// ============================================================================

// Remove cloud, shadow and defective pixels using SCL.
function maskSentinel2(image) {

  var scl = image.select('SCL');

  var mask = scl.neq(0)
    .and(scl.neq(1))
    .and(scl.neq(3))
    .and(scl.neq(8))
    .and(scl.neq(9))
    .and(scl.neq(10))
    .and(scl.neq(11));

  // Select required optical bands and convert to reflectance.
  var optical = image
    .select([
      'B2',
      'B3',
      'B4',
      'B5',
      'B8',
      'B11',
      'B12'
    ])
    .multiply(0.0001);

  return optical
    .updateMask(mask)
    .copyProperties(image, ['system:time_start']);
}


// ============================================================================
// STEP 5: CALCULATE OPTICAL VEGETATION INDICES
// ============================================================================

// Calculate nine vegetation indices and three supporting indicators.
function calculateOpticalIndices(image) {

  var blue = image.select('B2');

  var green = image.select('B3');

  var red = image.select('B4');

  var redEdge = image.select('B5');

  var nir = image.select('B8');

  var swir1 = image.select('B11');


  // 1. Normalized Difference Vegetation Index.
  var ndvi = image.expression(
    '(NIR - RED) / (NIR + RED)', {
    NIR: nir,
    RED: red
  }
  ).rename('NDVI');


  // 2. Enhanced Vegetation Index.
  var evi = image.expression(
    '2.5 * ((NIR - RED) / ' +
    '(NIR + 6 * RED - 7.5 * BLUE + 1))', {
    NIR: nir,
    RED: red,
    BLUE: blue
  }
  ).rename('EVI');


  // 3. Soil Adjusted Vegetation Index.
  var savi = image.expression(
    '1.5 * ((NIR - RED) / (NIR + RED + 0.5))', {
    NIR: nir,
    RED: red
  }
  ).rename('SAVI');


  // 4. Modified Soil Adjusted Vegetation Index.
  var msavi2 = image.expression(
    '(2 * NIR + 1 - sqrt(' +
    'pow((2 * NIR + 1), 2) - 8 * (NIR - RED))) / 2', {
    NIR: nir,
    RED: red
  }
  ).rename('MSAVI2');


  // 5. Normalized Difference Moisture Index.
  var ndmi = image.expression(
    '(NIR - SWIR1) / (NIR + SWIR1)', {
    NIR: nir,
    SWIR1: swir1
  }
  ).rename('NDMI');


  // 6. Green Normalized Difference Vegetation Index.
  var gndvi = image.expression(
    '(NIR - GREEN) / (NIR + GREEN)', {
    NIR: nir,
    GREEN: green
  }
  ).rename('GNDVI');


  // 7. Two-band Enhanced Vegetation Index.
  var evi2 = image.expression(
    '2.5 * ((NIR - RED) / (NIR + 2.4 * RED + 1))', {
    NIR: nir,
    RED: red
  }
  ).rename('EVI2');


  // 8. Normalized Difference Red Edge Index.
  var ndre = image.expression(
    '(NIR - RED_EDGE) / (NIR + RED_EDGE)', {
    NIR: nir,
    RED_EDGE: redEdge
  }
  ).rename('NDRE');


  // 9. Optimized Soil Adjusted Vegetation Index.
  var osavi = image.expression(
    '1.16 * ((NIR - RED) / (NIR + RED + 0.16))', {
    NIR: nir,
    RED: red
  }
  ).rename('OSAVI');


  // Supporting indicator 1: Normalized Difference Water Index.
  var ndwi = image.expression(
    '(GREEN - NIR) / (GREEN + NIR)', {
    GREEN: green,
    NIR: nir
  }
  ).rename('NDWI');


  // Supporting indicator 2: Normalized Difference Built-up Index.
  var ndbi = image.expression(
    '(SWIR1 - NIR) / (SWIR1 + NIR)', {
    SWIR1: swir1,
    NIR: nir
  }
  ).rename('NDBI');


  // Supporting indicator 3: Bare Soil Index.
  var bsi = image.expression(
    '((SWIR1 + RED) - (NIR + BLUE)) / ' +
    '((SWIR1 + RED) + (NIR + BLUE))', {
    SWIR1: swir1,
    RED: red,
    NIR: nir,
    BLUE: blue
  }
  ).rename('BSI');


  return image.addBands([
    ndvi,
    evi,
    savi,
    msavi2,
    ndmi,
    gndvi,
    evi2,
    ndre,
    osavi,
    ndwi,
    ndbi,
    bsi
  ]);
}


// ============================================================================
// STEP 6: PROCESS SENTINEL-2 FOR ALL YEARS
// ============================================================================

// Define the optical indicators.
var opticalBands = [
  'NDVI',
  'EVI',
  'SAVI',
  'MSAVI2',
  'NDMI',
  'GNDVI',
  'EVI2',
  'NDRE',
  'OSAVI',
  'NDWI',
  'NDBI',
  'BSI'
];

// District statistics scale.
var opticalScale = 5000;

print('================================================');
print('ANNUAL OPTICAL PROCESSING');
print('================================================');


// Process each year independently.
for (var year = 2017; year <= 2026; year++) {

  var startDate = ee.Date.fromYMD(year, 1, 1);

  var endDate = startDate.advance(1, 'year');


  // Filter the annual Sentinel-2 collection.
  var yearlyCollection = sentinel2
    .filterDate(startDate, endDate)
    .map(maskSentinel2);

  var imageCount = yearlyCollection.size();


  print('----------------------------------------');

  print('PROCESSING OPTICAL YEAR:', year);

  print('Sentinel-2 images:', imageCount);


  // Generate annual median composite.
  var annualComposite = yearlyCollection.median();


  // Calculate optical indices.
  var processedImage = calculateOpticalIndices(
    annualComposite
  );


  // Calculate Kondoa statistics.
  var kondoaStatistics = processedImage
    .select(opticalBands)
    .reduceRegion({
      reducer: ee.Reducer.mean(),
      geometry: kondoaGeometry,
      scale: opticalScale,
      maxPixels: 1e13,
      bestEffort: true,
      tileScale: 16
    });


  // Calculate Bahi statistics.
  var bahiStatistics = processedImage
    .select(opticalBands)
    .reduceRegion({
      reducer: ee.Reducer.mean(),
      geometry: bahiGeometry,
      scale: opticalScale,
      maxPixels: 1e13,
      bestEffort: true,
      tileScale: 16
    });


  // Create Kondoa record.
  var kondoaFeature = ee.Feature(
    null,
    kondoaStatistics
  ).set({
    YEAR: year,
    DISTRICT: 'Kondoa',
    IMAGE_COUNT: imageCount
  });


  // Create Bahi record.
  var bahiFeature = ee.Feature(
    null,
    bahiStatistics
  ).set({
    YEAR: year,
    DISTRICT: 'Bahi',
    IMAGE_COUNT: imageCount
  });


  // Create annual statistics collection.
  var annualStatistics = ee.FeatureCollection([
    kondoaFeature,
    bahiFeature
  ]);


  // Export each year independently.
  Export.table.toDrive({
    collection: annualStatistics,
    description: 'AGE418_Optical_Indices_' + year,
    folder: 'AGE418_Section_1_3',
    fileNamePrefix: 'Optical_Indices_' + year,
    fileFormat: 'CSV'
  });


  // Display maps for representative year 2025.
  if (year === 2025) {

    print('2025 optical composite:', processedImage);


    Map.addLayer(
      processedImage.select('NDVI'),
      {
        min: -0.2,
        max: 0.8,
        palette: ['brown', 'yellow', 'green']
      },
      '2025 NDVI'
    );


    Map.addLayer(
      processedImage.select('EVI'),
      {
        min: -0.2,
        max: 0.8,
        palette: ['brown', 'yellow', 'green']
      },
      '2025 EVI'
    );


    Map.addLayer(
      processedImage.select('NDMI'),
      {
        min: -0.5,
        max: 0.5,
        palette: ['brown', 'white', 'blue']
      },
      '2025 NDMI'
    );


    Map.addLayer(
      processedImage.select('NDWI'),
      {
        min: -0.5,
        max: 0.5,
        palette: ['brown', 'white', 'blue']
      },
      '2025 NDWI'
    );


    Map.addLayer(
      processedImage.select('BSI'),
      {
        min: -0.5,
        max: 0.5,
        palette: ['green', 'white', 'brown']
      },
      '2025 Bare Soil Index'
    );

  }

}


// ============================================================================
// STEP 7: SENTINEL-1 DATA ACQUISITION
// ============================================================================

// Load Sentinel-1 GRD data.
// Use ascending orbit images for temporal consistency.

var sentinel1 = ee.ImageCollection('COPERNICUS/S1_GRD')
  .filterBounds(studyArea)
  .filterDate('2016-01-01', '2027-01-01')
  .filter(
    ee.Filter.eq('instrumentMode', 'IW')
  )
  .filter(
    ee.Filter.eq('orbitProperties_pass', 'ASCENDING')
  )
  .filter(
    ee.Filter.listContains(
      'transmitterReceiverPolarisation',
      'VV'
    )
  )
  .filter(
    ee.Filter.listContains(
      'transmitterReceiverPolarisation',
      'VH'
    )
  )
  .select(['VV', 'VH']);


print('================================================');
print('SENTINEL-1 DATA ACQUISITION');
print('================================================');

print('Total Sentinel-1 images:', sentinel1.size());


// ============================================================================
// STEP 8: CALCULATE SENTINEL-1 RADAR INDICATORS
// ============================================================================

// Convert VV and VH from dB to linear power
// before calculating ratios and RVI.

function calculateRadarIndices(image) {

  var vvDb = image.select('VV');

  var vhDb = image.select('VH');


  // Convert VV to linear power.
  var vvLinear = ee.Image.constant(10)
    .pow(vvDb.divide(10));


  // Convert VH to linear power.
  var vhLinear = ee.Image.constant(10)
    .pow(vhDb.divide(10));


  // 1. VV/VH ratio.
  var vvVhRatio = vvLinear
    .divide(vhLinear)
    .rename('VV_VH_RATIO');


  // 2. VH/VV ratio.
  var vhVvRatio = vhLinear
    .divide(vvLinear)
    .rename('VH_VV_RATIO');


  // 3. Dual-polarisation Radar Vegetation Index.
  var rvi = vhLinear
    .multiply(4)
    .divide(vvLinear.add(vhLinear))
    .rename('RVI');


  // 4. VV-VH difference in dB.
  var difference = vvDb
    .subtract(vhDb)
    .rename('VV_VH_DIFFERENCE');


  return image.addBands([
    vvVhRatio,
    vhVvRatio,
    rvi,
    difference
  ]);

}


// ============================================================================
// STEP 9: ANNUAL SENTINEL-1 STATISTICS
// ============================================================================

// Define analysis years.
var radarYears = ee.List.sequence(2016, 2026);


// Define radar indicators.
var radarBands = [
  'VV',
  'VH',
  'VV_VH_RATIO',
  'VH_VV_RATIO',
  'RVI',
  'VV_VH_DIFFERENCE'
];


// Include half-year change indicators.
var allRadarBands = radarBands.concat([
  'VV_CHANGE',
  'VH_CHANGE'
]);


// Radar statistical scale.
var radarScale = 5000;


print('================================================');
print('SENTINEL-1 ANNUAL PROCESSING');
print('================================================');

print('Radar analysis years:', radarYears);


// This function calculates one district's statistics
// for one year and returns a single feature.

function calculateAnnualRadarStatistics(
  yearObject,
  districtGeometry,
  districtName
) {

  var year = ee.Number(yearObject);

  var startDate = ee.Date.fromYMD(year, 1, 1);

  var endDate = startDate.advance(1, 'year');


  // Filter annual Sentinel-1 images.
  var yearlyCollection = sentinel1.filterDate(
    startDate,
    endDate
  );


  var imageCount = yearlyCollection.size();


  // Annual median composite.
  var annualComposite = yearlyCollection.median();


  // Calculate annual radar indicators.
  var processedRadar = calculateRadarIndices(
    annualComposite
  );


  // First half of the year.
  var firstHalf = yearlyCollection
    .filterDate(
      startDate,
      startDate.advance(6, 'month')
    )
    .median();


  // Second half of the year.
  var secondHalf = yearlyCollection
    .filterDate(
      startDate.advance(6, 'month'),
      endDate
    )
    .median();


  // Calculate VV backscatter change.
  var vvChange = secondHalf.select('VV')
    .subtract(firstHalf.select('VV'))
    .rename('VV_CHANGE');


  // Calculate VH backscatter change.
  var vhChange = secondHalf.select('VH')
    .subtract(firstHalf.select('VH'))
    .rename('VH_CHANGE');


  // Add change indicators.
  processedRadar = processedRadar.addBands([
    vvChange,
    vhChange
  ]);


  // Calculate district-level mean values.
  var statistics = processedRadar
    .select(allRadarBands)
    .reduceRegion({
      reducer: ee.Reducer.mean(),
      geometry: districtGeometry,
      scale: radarScale,
      maxPixels: 1e13,
      bestEffort: true,
      tileScale: 16
    });


  // Return one feature with numeric year.
  return ee.Feature(null, statistics)
    .set('YEAR', year)
    .set('DISTRICT', districtName)
    .set('IMAGE_COUNT', imageCount);

}


// ============================================================================
// STEP 10: CREATE 22 RADAR RECORDS
// ============================================================================

// Create Kondoa annual records.
var kondoaRadarStatistics = ee.FeatureCollection(
  radarYears.map(function (year) {

    return calculateAnnualRadarStatistics(
      year,
      kondoaGeometry,
      'Kondoa'
    );

  })
);


// Create Bahi annual records.
var bahiRadarStatistics = ee.FeatureCollection(
  radarYears.map(function (year) {

    return calculateAnnualRadarStatistics(
      year,
      bahiGeometry,
      'Bahi'
    );

  })
);


// Merge the two collections.
// This produces 11 Kondoa records and 11 Bahi records.

var radarStatistics = kondoaRadarStatistics.merge(
  bahiRadarStatistics
);


print('================================================');
print('ANNUAL RADAR STATISTICS');
print('================================================');

print('Kondoa radar records:', kondoaRadarStatistics);

print('Bahi radar records:', bahiRadarStatistics);

print('Combined radar records:', radarStatistics);

print('First radar record:', radarStatistics.first());


// ============================================================================
// STEP 11: EXPORT ANNUAL RADAR STATISTICS
// ============================================================================

Export.table.toDrive({
  collection: radarStatistics,
  description: 'AGE418_Annual_Radar_Statistics_2016_2026',
  folder: 'AGE418_Section_1_3',
  fileNamePrefix: 'Annual_Radar_Statistics_2016_2026',
  fileFormat: 'CSV'
});


// ============================================================================
// STEP 12: ANNUAL RADAR VEGETATION INDEX CHART
// ============================================================================

var rviChart = ui.Chart.feature.groups({
  features: radarStatistics,
  xProperty: 'YEAR',
  yProperty: 'RVI',
  seriesProperty: 'DISTRICT'
})
  .setChartType('LineChart')
  .setOptions({

    title: 'Annual Radar Vegetation Index (RVI), 2016–2026',

    hAxis: {
      title: 'Year',
      format: '####'
    },

    vAxis: {
      title: 'Radar Vegetation Index'
    },

    lineWidth: 2,

    pointSize: 5,

    interpolateNulls: true

  });

print('Annual RVI comparison:', rviChart);


// ============================================================================
// STEP 13: ANNUAL VV BACKSCATTER CHART
// ============================================================================

var vvChart = ui.Chart.feature.groups({
  features: radarStatistics,
  xProperty: 'YEAR',
  yProperty: 'VV',
  seriesProperty: 'DISTRICT'
})
  .setChartType('LineChart')
  .setOptions({

    title: 'Annual Sentinel-1 VV Backscatter, 2016–2026',

    hAxis: {
      title: 'Year',
      format: '####'
    },

    vAxis: {
      title: 'VV Backscatter (dB)'
    },

    lineWidth: 2,

    pointSize: 5,

    interpolateNulls: true

  });

print('Annual VV comparison:', vvChart);


// ============================================================================
// STEP 14: ANNUAL VH BACKSCATTER CHART
// ============================================================================

var vhChart = ui.Chart.feature.groups({
  features: radarStatistics,
  xProperty: 'YEAR',
  yProperty: 'VH',
  seriesProperty: 'DISTRICT'
})
  .setChartType('LineChart')
  .setOptions({

    title: 'Annual Sentinel-1 VH Backscatter, 2016–2026',

    hAxis: {
      title: 'Year',
      format: '####'
    },

    vAxis: {
      title: 'VH Backscatter (dB)'
    },

    lineWidth: 2,

    pointSize: 5,

    interpolateNulls: true

  });

print('Annual VH comparison:', vhChart);


// ============================================================================
// STEP 15: DISPLAY 2025 SENTINEL-1 MAPS
// ============================================================================

// Filter 2025 Sentinel-1 images.
var radar2025 = sentinel1.filterDate(
  '2025-01-01',
  '2026-01-01'
);


// Generate median composite.
var radarComposite2025 = radar2025.median();


// Calculate radar indicators.
var radarIndices2025 = calculateRadarIndices(
  radarComposite2025
);


// Display VV backscatter.
Map.addLayer(
  radarIndices2025.select('VV'),
  {
    min: -20,
    max: 0
  },
  '2025 Sentinel-1 VV'
);


// Display VH backscatter.
Map.addLayer(
  radarIndices2025.select('VH'),
  {
    min: -25,
    max: -5
  },
  '2025 Sentinel-1 VH'
);


// Display Radar Vegetation Index.
Map.addLayer(
  radarIndices2025.select('RVI'),
  {
    min: 0,
    max: 1.5,
    palette: ['brown', 'yellow', 'green']
  },
  '2025 Radar Vegetation Index'
);


// Display VV/VH ratio.
Map.addLayer(
  radarIndices2025.select('VV_VH_RATIO'),
  {
    min: 1,
    max: 10,
    palette: ['blue', 'white', 'red']
  },
  '2025 VV/VH Ratio'
);


print('2025 Sentinel-1 image count:', radar2025.size());


// ============================================================================
// STEP 16: FINAL PROCESSING SUMMARY
// ============================================================================

print('================================================');
print('SECTION 1.3 PROCESSING SUMMARY');
print('================================================');

print('Study area wards:', wards.size());

print('Optical analysis period: 2017–2026');

print('Radar analysis period: 2016–2026');

print('Optical vegetation indices:', opticalBands);

print('Number of vegetation indices:', 9);

print('Number of supporting optical indicators:', 3);

print('Radar indicators:', radarBands);

print('Expected optical export tasks:', 10);

print('Expected radar export tasks:', 1);

print('Expected annual radar records:', 22);

print('2025 optical and radar maps displayed.');

print('2026 is an incomplete year.');

print('================================================');
print('END OF SECTION 1.3');
print('================================================');