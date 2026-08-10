import * as fs from 'fs';
import * as path from 'path';

export class LegacyStorageAPI {
  writeData(filePath: string, blob: string): void {
    fs.writeFileSync(filePath, blob, 'utf-8');
  }

  readData(filePath: string): string {
    try {
      return fs.readFileSync(filePath, 'utf-8');
    } catch (error) {
      // Return empty string if file doesn't exist
      return '';
    }
  }
}
