import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import '../../src/animated-weather-card';

const makeHass = () => ({
    states: {
        'weather.home': {
            entity_id: 'weather.home',
            state: 'partlycloudy',
            attributes: { temperature: 22, humidity: 55, wind_speed: 12 },
        },
        'sun.sun': {
            entity_id: 'sun.sun',
            state: 'above_horizon',
            attributes: { elevation: 35, azimuth: 180 },
        },
    },
    config: {
        unit_system: { temperature: '°C', length: 'km' },
        time_zone: 'UTC',
        language: 'en',
        location_name: 'Home',
    },
    language: 'en',
    localize: (k: string) => k,
});

describe('background_only option', () => {
    let card: HTMLElement;

    beforeEach(() => {
        card = document.createElement('animated-weather-card');
    });

    afterEach(() => {
        card.remove();
    });

    it('renders weather-info and weather-skeleton by default', () => {
        (card as any).setConfig({ type: 'custom:animated-weather-card', entity: 'weather.home' });
        document.body.appendChild(card);
        (card as any).hass = makeHass();

        expect(card.querySelector('.weather-info')).not.toBeNull();
        expect(card.querySelector('.weather-skeleton')).not.toBeNull();
        expect(card.querySelector('.sky')).not.toBeNull();
        expect(card.querySelector('.animation-layer')).not.toBeNull();
    });

    it('omits weather-info, weather-skeleton, and extras when background_only is true', () => {
        (card as any).setConfig({
            type: 'custom:animated-weather-card',
            entity: 'weather.home',
            background_only: true,
            show_forecast: true,
            show_note: true,
            show_clock: true,
        });
        document.body.appendChild(card);
        (card as any).hass = makeHass();

        expect(card.querySelector('.weather-info')).toBeNull();
        expect(card.querySelector('.weather-skeleton')).toBeNull();
        expect(card.querySelector('.sky')).not.toBeNull();
        expect(card.querySelector('.animation-layer')).not.toBeNull();
        expect(card.querySelector('.clouds-container')).not.toBeNull();
    });
});
