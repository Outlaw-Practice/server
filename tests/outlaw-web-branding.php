<?php
declare(strict_types=1);
/**
 * SPDX-FileCopyrightText: 2026 Outlaw Practice LLC
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

namespace OCP {
    interface IConfig {}
    class Util {
        public static array $headers = [];
        public static array $scripts = [];
        public static array $styles = [];
        public static function addHeader(string $tag, array $attributes): void {
            self::$headers[] = [$tag, $attributes];
        }
        public static function addScript(string $app, string $name): void {
            self::$scripts[] = [$app, $name];
        }
        public static function addStyle(string $app, string $name): void {
            self::$styles[] = [$app, $name];
        }
    }
}

namespace {
    class BrandingConfig implements \OCP\IConfig {
        public function getAppValue(string $app, string $key, string $fallback): string {
            if ($app !== 'theming' || $key !== 'cachebuster' || $fallback !== '0') {
                throw new \RuntimeException('Unexpected configuration access');
            }
            return 'revision / 7&8';
        }
    }
    class BrandingContainer {
        public function get(string $class): BrandingConfig {
            if ($class !== \OCP\IConfig::class) {
                throw new \RuntimeException('Unexpected container access');
            }
            return new BrandingConfig();
        }
    }
    class OC {
        public static string $SERVERROOT;
        public static string $WEBROOT = '/cloud';
        public static BrandingContainer $server;
    }
    function check(bool $condition, string $message): void {
        if (!$condition) { throw new \RuntimeException($message); }
    }
    OC::$SERVERROOT = dirname(__DIR__);
    OC::$server = new BrandingContainer();
    require OC::$SERVERROOT . '/themes/outlaw/defaults.php';
    $theme = new \OC_Theme();
    $source = '/source/' . rawurlencode(basename(realpath(OC::$SERVERROOT))) . '/';
    $favicon = '/cloud/apps/theming/image/favicon?useSvg=1&v=revision%20%2F%207%268';
    check(\OCP\Util::$headers === [
        ['link', ['id' => 'outlaw-source-offer', 'rel' => 'alternate', 'title' => 'Source code', 'href' => $source]],
        ['link', ['rel' => 'icon', 'type' => 'image/svg+xml', 'href' => $favicon]],
        ['link', ['rel' => 'mask-icon', 'href' => $favicon, 'color' => '#789154']],
    ], 'The source offer and adaptive icon headers must preserve their exact targets');
    check(\OCP\Util::$scripts === [['core', 'outlaw-cloud-35-0-0-19']], 'Updated theme script missing');
    check(\OCP\Util::$styles === [['core', 'outlaw-cloud']], 'Updated theme stylesheet missing');
    check(is_file(OC::$SERVERROOT . '/core/js/outlaw-cloud-35-0-0-19.js'), 'Theme script must exist');
    check(is_file(OC::$SERVERROOT . '/core/css/outlaw-cloud.css'), 'Theme stylesheet must exist');
    check(str_contains($theme->getLongFooter(), 'href="' . $source . '"'), 'Footer source target must follow the installed release');
    $css = file_get_contents(OC::$SERVERROOT . '/themes/outlaw/core/css/guest.css');
    check(str_contains($css, 'margin-block-end: 1em;'), 'Guest logo spacing must remain 1em');
    check(str_contains($css, 'color-scheme: dark;'), 'The blue guest surface must select light logo ink');
    echo "PASS: adaptive favicon, source offer, cache encoding, guest contrast and spacing\n";
}
