import Component from "@glimmer/component";
import { tracked } from "@glimmer/tracking";
import { service } from "@ember/service";
import getURL from "discourse/lib/get-url";
import {
  eventLimit,
  isHomePath,
  LIVE_PATH,
  LIST_PATH,
  loadPublicEvents,
  localIntroPath,
  MANAGER_PATH,
} from "../lib/sorae-home-data";

import { isActivePlacement, showManagerShortcut } from "../lib/sorae-home-layout";

const REFRESH_MS = 120_000;
const REQUEST_TIMEOUT_MS = 15_000;

class PublicEvents extends Component {
  @tracked cards = [];
  stopped = false;
  request = null;
  timer = null;

  constructor() {
    super(...arguments);
    this.refresh();
  }

  get liveURL() {
    return getURL(LIVE_PATH);
  }

  async refresh() {
    if (this.stopped) {
      return;
    }
    if (typeof document !== "undefined" && document.hidden) {
      this.timer = setTimeout(() => this.refresh(), REFRESH_MS);
      return;
    }
    const request = new AbortController();
    this.request = request;
    const timeout = setTimeout(() => request.abort(), REQUEST_TIMEOUT_MS);
    try {
      const rows = await loadPublicEvents({
        listPath: getURL(LIST_PATH),
        limit: eventLimit(this.args.limit),
        signal: request.signal,
      });
      if (!this.stopped && !request.signal.aborted) {
        this.cards = rows.map((item) => ({ ...item, url: getURL(item.path) }));
      } else if (!this.stopped) {
        this.cards = [];
      }
    } catch {
      // Do not break the forum, show fake data, or retain stale permissions.
      if (!this.stopped) {
        this.cards = [];
      }
    } finally {
      clearTimeout(timeout);
      this.request = null;
      if (!this.stopped) {
        this.timer = setTimeout(() => this.refresh(), REFRESH_MS);
      }
    }
  }

  willDestroy() {
    this.stopped = true;
    clearTimeout(this.timer);
    this.request?.abort();
    super.willDestroy(...arguments);
  }

  <template>
    {{#if this.cards.length}}
      <section class="sorae-home__events" aria-label="Giải đấu và sự kiện công khai">
        <div class="sorae-home__events-heading">
          <h2><span aria-hidden="true">🏆</span> Giải đấu &amp; sự kiện</h2>
          <a class="sorae-home__all" href={{this.liveURL}}>Xem tất cả <span aria-hidden="true">›</span></a>
        </div>
        <div class="sorae-home__event-grid">
          {{#each this.cards as |card|}}
            <a class="sorae-home__event" data-running={{if card.running "true" "false"}} href={{card.url}}>
              <span class="sorae-home__event-media">{{#if card.image}}<img src={{card.image}} alt="" loading="lazy" />{{else}}<span aria-hidden="true">🏆</span>{{/if}}</span>
              <div class="sorae-home__event-identity">
                <span class="sorae-home__status"><span class="sorae-home__dot" aria-hidden="true"></span>{{card.statusLabel}}</span>
                <strong class="sorae-home__event-title">{{card.title}}</strong>
                {{#if card.pond}}<span class="sorae-home__meta">📍 {{card.pond}}</span>{{/if}}
              </div>
              <div class="sorae-home__event-data">
                {{#if card.startLabel}}<span class="sorae-home__meta">Bắt đầu · <b>{{card.startLabel}}</b></span>{{/if}}
                {{#if card.endLabel}}<span class="sorae-home__meta">Kết thúc · <b>{{card.endLabel}}</b></span>{{/if}}
                {{#if card.metrics}}<span class="sorae-home__metrics">{{card.metrics}}</span>{{/if}}
                {{#if card.award}}<span class="sorae-home__meta">🏅 {{card.award.title}} · Ô {{card.award.seat}} {{card.award.metric}}</span>{{/if}}
              </div>
              <span class="sorae-home__event-action">{{card.actionLabel}} <span aria-hidden="true">›</span></span>
            </a>
          {{/each}}
        </div>
      </section>
    {{/if}}
  </template>
}

export default class SoraeHome extends Component {
  @service router;
  @service site;
  @service siteSettings;
  @service currentUser;

  get mobile() {
    return this.site.mobileView;
  }

  get home() {
    return isActivePlacement(this.args.placement, this.mobile) &&
      isHomePath(this.router.currentURL, getURL("/"));
  }

  get liveEnabled() {
    return this.siteSettings.sorae_giai_dau_bat === true;
  }

  get managerEnabled() {
    return this.siteSettings.sorae_manager_enabled === true;
  }

  get showLive() {
    return settings.show_live_shortcut && this.liveEnabled;
  }

  get showManager() {
    return showManagerShortcut({
      enabled: settings.show_manager_shortcut,
      managerEnabled: this.managerEnabled,
      mobile: this.mobile,
      managerAllowed: this.managerAllowed,
    });
  }

  get showEvents() {
    return settings.show_events && this.liveEnabled;
  }

  get anySection() {
    return settings.enabled && (this.showLive || this.showManager || this.showEvents);
  }

  get showShortcuts() {
    return this.showLive || this.showManager;
  }

  get managerAllowed() {
    // Use the plugin's serialized permission, including invited pond staff.
    // The actual Manager controller remains the authority on every request.
    return this.currentUser?.sorae_manager_allowed === true;
  }

  get managerURL() {
    return getURL(this.managerAllowed ? MANAGER_PATH : localIntroPath(settings.manager_intro_path));
  }

  get liveURL() {
    return getURL(LIVE_PATH);
  }

  get limit() {
    return settings.event_limit;
  }

  <template>
    {{#if this.home}}
      {{#if this.anySection}}
        <section class={{if this.mobile "sorae-home sorae-home--mobile" "sorae-home"}} aria-label="Sorae Home">
          {{#if this.showShortcuts}}
            <nav class="sorae-home__shortcuts" aria-label="Công cụ Sorae">
              {{#if this.showLive}}
                <a class="sorae-home__shortcut sorae-home__shortcut--live" href={{this.liveURL}}>
                  <span class="sorae-home__icon" aria-hidden="true">🏆</span>
                  <span class="sorae-home__shortcut-text">
                    {{#if this.mobile}}
                      <strong>Giải đấu</strong>
                      <span>Theo dõi trực tiếp</span>
                    {{else}}
                      <strong>Sorae Trực Tiếp</strong>
                      <span>Giải đấu &amp; sự kiện câu cá</span>
                    {{/if}}
                  </span>
                  <span class="sorae-home__chevron" aria-hidden="true">›</span>
                </a>
              {{/if}}
              {{#if this.showManager}}
                <a class="sorae-home__shortcut sorae-home__shortcut--manager" href={{this.managerURL}}>
                  <span class="sorae-home__icon" aria-hidden="true">🎛️</span>
                  <span class="sorae-home__shortcut-text">
                    <strong>Quản lý hồ câu</strong>
                    {{#if this.managerAllowed}}
                      <span>Điều hành &amp; thu chi</span>
                    {{else}}
                      <span>Tìm hiểu / xin quyền</span>
                    {{/if}}
                  </span>
                  <span class="sorae-home__chevron" aria-hidden="true">›</span>
                </a>
              {{/if}}
            </nav>
          {{/if}}
          {{#if this.showEvents}}
            <PublicEvents @limit={{this.limit}} />
          {{/if}}
        </section>
      {{/if}}
    {{/if}}
  </template>
}
