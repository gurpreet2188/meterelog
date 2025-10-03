// globals.d.ts

// 1. Import the main Options type from ApexCharts
import type { ApexOptions } from 'apexcharts';

// 2. Extend the global Window interface
declare global {
  interface Window {
    // Declare Apex as an optional property that matches the structure of ApexOptions
    // Note: window.Apex is typically an object used to set global defaults.
    Apex?: ApexOptions;
  }
}
