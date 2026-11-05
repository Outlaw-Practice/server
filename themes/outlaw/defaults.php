<?php
declare(strict_types=1);

/** Source offer for the exact installed Outlaw release. */
class OC_Theme {
    private string $sourceUrl;

    public function __construct() {
        $this->sourceUrl = '/source/' . rawurlencode(basename(realpath(\OC::$SERVERROOT))) . '/';
        \OCP\Util::addHeader('link', [
            'id' => 'outlaw-source-offer', 'rel' => 'alternate',
            'title' => 'Source code', 'href' => $this->sourceUrl,
        ]);
        // Modern browsers keep the SVG palette adaptive; legacy icons remain available.
        $cache = \OC::$server->get(\OCP\IConfig::class)->getAppValue('theming', 'cachebuster', '0');
        $favicon = \OC::$WEBROOT . '/apps/theming/image/favicon?useSvg=1&v=' . rawurlencode($cache);
        \OCP\Util::addHeader('link', [
            'rel' => 'icon', 'type' => 'image/svg+xml', 'href' => $favicon,
        ]);
        \OCP\Util::addHeader('link', [
            'rel' => 'mask-icon', 'href' => $favicon, 'color' => '#789154',
        ]);
        \OCP\Util::addScript('core', 'outlaw-cloud-35-0-0-19');
        \OCP\Util::addStyle('core', 'outlaw-cloud');
    }

    public function getLongFooter(): string {
        return 'Nextcloud · <a class="outlaw-source-offer" href="' . $this->sourceUrl
            . '" target="_blank" rel="noopener noreferrer">Source code for this installation</a>';
    }
}
