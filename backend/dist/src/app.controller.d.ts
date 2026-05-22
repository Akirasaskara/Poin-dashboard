import { AppService } from './app.service';
export declare class AppController {
    private readonly appService;
    constructor(appService: AppService);
    getHealthCheck(): {
        status: string;
        service: string;
        timestamp: string;
        version: string;
    };
}
