import { HttpClient, HttpContext } from '@angular/common/http';
import { inject, Injectable, isDevMode } from '@angular/core';
import { lastValueFrom, tap } from 'rxjs';
import { HTTP_ERROR_HANDLING_MODE } from '@connected-ng/core/errors';

@Injectable({
  providedIn: 'root',
})
export class HttpConfigurationLoader {
  constructor() { }

  private config?: any;

  http = inject(HttpClient);

  async loadConfig(): Promise<any> {
    let request = this.http
      .get<any>('/config/config.json')
      .pipe(tap((data) => this.config = data));

    let result = await lastValueFrom<any>(request);

    // config.dev.json is a developer's local override. Deployed builds don't have it,
    // so asking for it there only puts a 404 in the browser console.
    if (isDevMode()) {
      try {
        let devConfig = await lastValueFrom(this.http.get<any>('/config/config.dev.json', { context: new HttpContext().set(HTTP_ERROR_HANDLING_MODE, 'silent') }));

        Object.assign(result, devConfig);
      } catch { }
    }

    return result;
  }

  getConfig(): any {
    return this.config ?? { apiUrl: '', apiAccessToken: '' };
  }

  public getBaseServerUrl() {
    return this.getConfig().apiUrl;
  }

  public getApiAccessToken() {
    return this.getConfig().apiAccessToken;
  }
}
