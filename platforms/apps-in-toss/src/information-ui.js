/* Keep information lookup usable when the external map SDK is unavailable. */
(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const hasMap = () => Boolean(window.kakao?.maps);
  // A search-box tooltip overlaps the second control row at phone widths.
  const empty = byId('noResult');empty.setAttribute('role', 'status');
  document.querySelector('.controls').append(empty);
  const dialog = document.createElement('dialog');
  dialog.id = 'tossStationDialog';
  dialog.className = 'toss-station-dialog';
  dialog.setAttribute('aria-labelledby', 'tossStationTitle');
  let returnFocus;
  const text = (tag, value, className) => {
    const node = document.createElement(tag);
    node.textContent = value;
    if (className) node.className = className;
    return node;
  };
  function showOnMap(station) {
    mapViewport.cancelFit?.();
    closeStationOverlay();
    if (map.getLevel() > 5) map.setLevel(5);
    map.setCenter(new kakao.maps.LatLng(station.lat, station.lng));
    byId('searchAreaBtn').focus({preventScroll:true});
  }
  function appendVisitActions(host, station, mapAvailable = false) {
    const actions = document.createElement('div');
    actions.className = 'toss-station-actions';
    const address = station.address?.trim();
    const copy = text('button', address ? '주소 복사' : '이름 복사', 'toss-address-copy');
    copy.type = 'button';
    const status = text('p', '', 'toss-copy-status');
    status.setAttribute('role', 'status');
    function externalLink(label, className, url, failure) {
      const link = text('a', label, className);
      link.href = url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.addEventListener('click', async event => {
        const open = window.GasToss?.openWebDirections;
        if (!open) return;
        event.preventDefault();
        if (link.hasAttribute('aria-disabled')) return;
        link.setAttribute('aria-disabled', 'true');
        status.textContent = '';
        try {
          await open(link.href);
        } catch (_) {
          status.textContent = failure;
        } finally {
          link.removeAttribute('aria-disabled');
        }
      });
      return link;
    }
    const hasCoordinates = Number.isFinite(station.lat) && Number.isFinite(station.lng);
    if (station.route_eligible === true && hasCoordinates) {
      // Pass only the selected destination. The traveler chooses the start on Kakao Map.
      const directions = externalLink('카카오맵 길찾기', 'toss-web-directions',
        'https://map.kakao.com/link/to/' + pointLabel(station.name, station.lat, station.lng),
        '카카오맵을 열지 못했어요. 주소를 복사해 지도에서 검색해 주세요.');
      actions.classList.add('has-web-directions');
      actions.append(directions);
    }
    if (address || station.name?.trim()) {
      // The shared link opens by coordinates; stations without them still need a text search.
      actions.append(externalLink(hasCoordinates ? '네이버지도에서 보기' : '네이버지도 검색', 'toss-naver-search',
        hasCoordinates ? getNaverMapWebUrl(station)
          : 'https://map.naver.com/p/search/' + encodeURIComponent([station.name, address].filter(Boolean).join(' ')),
        '네이버지도를 열지 못했어요. 주유소 정보를 복사해 지도에서 검색해 주세요.'));
    }
    if (mapAvailable && hasCoordinates) {
      const view = text('button', '지도에서 보기', 'toss-show-station');
      view.type = 'button';
      view.addEventListener('click', () => showOnMap(station));
      actions.append(view);
    }
    copy.addEventListener('click', async () => {
      const value = address || station.name;
      copy.disabled = true;
      try {
        try { await navigator.clipboard.writeText(value); }
        catch (_) {
          const field = document.createElement('textarea');field.value = value;field.readOnly = true;
          field.tabIndex = -1;field.setAttribute('inputmode', 'none');
          field.style.cssText = 'position:fixed;left:0;top:0;width:2px;height:2px;opacity:.01;font-size:16px';
          host.append(field);field.select();
          let copied = false;
          try { copied = document.execCommand('copy'); } finally { field.remove(); }
          if (!copied) throw new Error('copy unavailable');
        }
        status.textContent = (address ? '주소를' : '주유소 이름을') + ' 복사했어요. 지도 앱 검색창에 붙여넣으세요.';
      } catch (_) {
        status.textContent = address ? '복사하지 못했어요. 표시된 주소를 길게 눌러 복사해 주세요.' : '복사하지 못했어요. 표시된 이름을 길게 눌러 복사해 주세요.';
      } finally {
        copy.disabled = false;
        copy.focus({preventScroll:true});
      }
    });
    actions.append(copy);
    host.append(actions, status);
  }
  // Inside Toss, web links from the route panel need the SDK to leave the mini app.
  byId('tripPanel').addEventListener('click', event => {
    const link = event.target.closest('a[target="_blank"]'), open = window.GasToss?.openWebDirections;
    if (!link || !open) return;
    event.preventDefault();
    Promise.resolve().then(() => open(link.href)).catch(() => {
      byId('tripStatus').textContent = '카카오맵을 열지 못했어요. 주유소 상세에서 주소를 복사해 지도에서 검색해 주세요.';
    });
  });
  document.querySelector('.app').append(dialog);
  dialog.addEventListener('close', () => {
    (returnFocus?.isConnected ? returnFocus : byId('searchInput')).focus({preventScroll:true});
  });
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
  });
  window.GasTossUI = {
    showStationDetails(station, trigger) {
      returnFocus = trigger;
      const heading = text('div', '', 'toss-station-heading');
      const title = text('h2', station.name);title.id = 'tossStationTitle';title.dataset.noI18n = '';
      const close = text('button', '닫기');close.type = 'button';close.setAttribute('aria-label', '주유소 상세 닫기');
      close.addEventListener('click', () => dialog.close());heading.append(title, close);
      const prices = GasStationResults.priceText(station, PRICES[station.id], PRICE_INFO[station.id]?.source_dates);
      const address = text('p', station.address || '상세주소 미확인');address.dataset.noI18n = '';
      dialog.replaceChildren(heading, address,
        text('p', GasMerchantDisplay.paymentSummary(station), 'toss-station-payment'),
        text('p', GasMerchantDisplay.verificationText(station) || '확인일 미확인', 'toss-station-note'));
      if (prices) dialog.append(text('p', prices, 'toss-station-prices'));
      appendVisitActions(dialog, station);
      dialog.showModal();
    },
  };
  const detail = byId('stationDetails');
  new MutationObserver(() => {
    if (!detail.firstElementChild || detail.querySelector('.toss-station-actions')) return;
    const station = typeof allMarkers !== 'undefined' && typeof activeOverlay !== 'undefined'
      ? allMarkers.find(item => item.overlay === activeOverlay)?.station : null;
    if (station) appendVisitActions(detail.firstElementChild, station, true);
  }).observe(detail, {childList:true});
  const search = byId('searchInput'), clear = byId('searchClear');
  search.addEventListener('input', () => {
    if (!hasMap()) clear.classList.toggle('visible', Boolean(search.value));
  });
  clear.addEventListener('click', () => {
    if (hasMap()) return;
    search.value = '';search.dispatchEvent(new Event('input', {bubbles:true}));search.focus();
  });
  // Capture runs before the shared reset handler recomputes regional results.
  byId('resetBtn').addEventListener('click', () => {
    if (hasMap()) return;
    search.value = '';search.dispatchEvent(new Event('input', {bubbles:true}));
    document.querySelector('.filter-btn[data-filter="all"]').click();
  }, true);
})();
