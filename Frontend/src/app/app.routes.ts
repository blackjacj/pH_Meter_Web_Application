import { Routes } from '@angular/router';

export const routes: Routes = [
    {
        path: '',
        pathMatch: 'full',
        loadComponent: () => {
            return import('./home/home.component').then((m) => m.HomeComponent)
        },
    },
    {
        path: 'how-to-use-leobot',
        pathMatch: 'full',
        loadComponent: () => {
            return import('./how-to-use-leobot/how-to-use-leobot.component').then((m) => m.HowToUseLeobotComponent)
        },
    },
    {
        path: 'arduino-instructions',
        pathMatch: 'full',
        loadComponent: () => {
            return import('./arduino-instructions/arduino-instructions.component').then((m) => m.ArduinoInstructionsComponent)
        },
    },
    {
        path: 'login',
        pathMatch: 'full',
        loadComponent: () => {
            return import('./login/login.component').then((m) => m.LoginComponent)
        },
    },
    {
        path: 'register',
        pathMatch: 'full',
        loadComponent: () => {
            return import('./register/register.component').then((m) => m.RegisterComponent)
        },
    },
    {
        path: 'tests',
        pathMatch: 'full',
        loadComponent: () => {
            return import('./tests/tests.component').then((m) => m.TestsComponent)
        },
    },
    {
        path: 'test-detail/:id',
        pathMatch: 'full',
        loadComponent: () => {
            return import('./test-detail/test-detail.component').then((m) => m.TestDetailComponent)
        },
    },
    {
        path: 'forgot-password',
        pathMatch: 'full',
        loadComponent: () => {
            return import('./forgot-password/forgot-password.component').then((m) => m.ForgotPasswordComponent)
        },
    },
    {
        path: 'reset-password',
        pathMatch: 'full',
        loadComponent: () => {
            return import('./reset-password/reset-password.component').then((m) => m.ResetPasswordComponent)
        },
    },
    {
        path: 'account',
        pathMatch: 'full',
        loadComponent: () => {
            return import('./account/account.component').then((m) => m.AccountComponent)
        },
    },
];
