var __scriptCache = {};

function include(scriptUrl) {
	if (__scriptCache[scriptUrl]) {
		return __scriptCache[scriptUrl];
	}
	__scriptCache[scriptUrl] = new Promise(function (resolve, reject) {
		var script = document.createElement('script');
		script.src = scriptUrl;
		script.async = false;
		script.onload = function () { resolve(); };
		script.onerror = function () { reject(new Error('Failed to load ' + scriptUrl)); };
		document.head.appendChild(script);
	});
	return __scriptCache[scriptUrl];
};

function includeSeries(urls) {
	var p = Promise.resolve();
	for (var i = 0; i < urls.length; i++) {
		(function (u) {
			p = p.then(function () { return include(u); });
		})(urls[i]);
	}
	return p;
}

function onDomReady(fn) {
	if (document.readyState === 'loading') {
		document.addEventListener('DOMContentLoaded', fn);
	} else {
		fn();
	}
}

function ensureViewportMeta() {
	var ua = navigator.userAgent.toLocaleLowerCase();
	var regV = /ipod|ipad|iphone/gi;
	var isIOS = !!ua.match(regV);
	var userScale = isIOS ? '' : ',user-scalable=0';
	var content = 'width=device-width,initial-scale=1.0' + userScale;
	var viewport = document.querySelector('meta[name="viewport"]');
	if (!viewport) {
		viewport = document.createElement('meta');
		viewport.setAttribute('name', 'viewport');
		document.head.appendChild(viewport);
	}
	viewport.setAttribute('content', content);
}

function isIE() {
	var myNav = navigator.userAgent.toLowerCase();
	return (myNav.indexOf('msie') != -1) ? parseInt(myNav.split('msie')[1]) : false;
};

/* Orientation tablet fix
 ========================================================*/
ensureViewportMeta();

function initPageFeatures() {
	var $ = jQuery;
	var html = $('html');
	var isDesktop = html.hasClass('desktop');
	var hasEqualGroup = $('[data-equal-group]').length > 0;
	var hasMenuToggle = $('.sf-menu-toggle').length > 0;
	var hasMap = $('.rd-google-map').length > 0;
	var hasLazyImages = $('.lazy-img img').length > 0;
	var hasContactForm = $('#contact-form').length > 0;
	var hasSearchResults = $('#search-results').length > 0;
	var hasOwl = $('.owl-carousel').length > 0;
	var hasCamera = $('#camera').length > 0;
	var isOldIe = isIE() && isIE() > 9;
	var baseScripts = [
		'js/jquery.cookie.js',
		'js/jquery.easing.js',
		'js/superfish.js'
	];
	var optionalScripts = [];

	if (isDesktop) {
		optionalScripts.push('js/tmstickup.js');
		optionalScripts.push('js/jquery.ui.totop.js');
		optionalScripts.push('js/jquery.mousewheel.min.js');
		optionalScripts.push('js/jquery.simplr.smoothscroll.min.js');
	}
	if (hasEqualGroup) {
		optionalScripts.push('js/jquery.equalheights.js');
	}
	if (!hasMenuToggle) {
		optionalScripts.push('js/jquery.mobilemenu.js');
	}
	if (hasMap) {
		optionalScripts.push('js/jquery.rd-google-map.js');
	}
	if (((navigator.userAgent.toLowerCase().indexOf('msie') == -1) || isOldIe) && isDesktop) {
		optionalScripts.push('js/wow/wow.js');
	}
	if (hasLazyImages) {
		optionalScripts.push('js/jquery.unveil.js');
	}
	if (hasContactForm) {
		optionalScripts.push('js/modal.js');
		optionalScripts.push('js/TMForm.js');
	}
	if (hasSearchResults) {
		optionalScripts.push('search/search.js');
	}
	if (hasOwl) {
		optionalScripts.push('js/owl.carousel.min.js');
	}
	if (hasCamera) {
		if (!(isIE() && (isIE() > 9))) {
			optionalScripts.push('js/jquery.mobile.customized.min.js');
		}
		optionalScripts.push('js/camera.js');
	}

	includeSeries(baseScripts.concat(optionalScripts)).then(function () {
		/* Copyright Year */
		$("#copyright-year").text((new Date).getFullYear());

		if (isDesktop && typeof $('#stuck_container').TMStickUp === 'function') {
			$(window).on('load', function () {
				$('#stuck_container').TMStickUp({});
			});
		}

		if (isDesktop && typeof $().UItoTop === 'function') {
			$().UItoTop({ easingType: 'easeOutQuart' });
		}

		if (isDesktop && typeof $.srSmoothscroll === 'function') {
			$.srSmoothscroll({ step: 150, speed: 800 });
		}

		if (hasMenuToggle) {
			var o = $('.sf-menu-toggle');
			var n = $('.nav');
			o.click(function () {
				n.toggleClass('active');
				return false;
			});
			$(document).click(function (e) {
				if (n.hasClass('active')) {
					var target = e.clientX;
					if (target > (n.width())) {
						n.removeClass('active');
					}
				}
			});
		}

		if (hasMap && $.fn.googleMap) {
			var rdGoogleMaps = $(".rd-google-map");
			$.getScript("//maps.google.com/maps/api/js?key=AIzaSyAwH60q5rWrS8bXwpkZwZwhw9Bw0pqKTZM&sensor=false&libraries=geometry,places&v=3.7", function () {
				var head = document.getElementsByTagName('head')[0];
				var insertBefore = head.insertBefore;
				head.insertBefore = function (newElement, referenceElement) {
					if (newElement.href && newElement.href.indexOf('//fonts.googleapis.com/css?family=Roboto') != -1 || newElement.innerHTML.indexOf('gm-style') != -1) {
						return;
					}
					insertBefore.call(head, newElement, referenceElement);
				};

				for (var i = 0; i < rdGoogleMaps.length; i++) {
					var $this = $(rdGoogleMaps[i]);
					var styles = $this.attr("data-styles");
					$this.googleMap({
						marker: {
							basic: $this.data('marker'),
							active: $this.data('marker-active')
						},
						styles: styles ? JSON.parse(styles) : [],
						onInit: function (map) {
							var inputAddress = $('#rd-google-map-address');
							if (inputAddress.length) {
								var input = inputAddress;
								var geocoder = new google.maps.Geocoder();
								var marker = new google.maps.Marker({ map: map, icon: $this.data('marker-url') });
								var autocomplete = new google.maps.places.Autocomplete(inputAddress[0]);
								autocomplete.bindTo('bounds', map);
								inputAddress.attr('placeholder', '');
								inputAddress.on('change', function () { $("#rd-google-map-address-submit").trigger('click'); });
								inputAddress.on('keydown', function (e) {
									if (e.keyCode == 13) { $("#rd-google-map-address-submit").trigger('click'); }
								});
								$("#rd-google-map-address-submit").on('click', function (e) {
									e.preventDefault();
									var address = input.val();
									geocoder.geocode({ 'address': address }, function (results, status) {
										if (status == google.maps.GeocoderStatus.OK) {
											var latitude = results[0].geometry.location.lat();
											var longitude = results[0].geometry.location.lng();
											map.setCenter(new google.maps.LatLng(parseFloat(latitude), parseFloat(longitude)));
											marker.setPosition(new google.maps.LatLng(parseFloat(latitude), parseFloat(longitude)));
										}
									});
								});
							}
						}
					});
				}
			});
		}

		if (((navigator.userAgent.toLowerCase().indexOf('msie') == -1) || isOldIe) && isDesktop && typeof WOW !== 'undefined') {
			new WOW().init();
		}

		if (hasLazyImages && typeof $.fn.unveil === 'function') {
			var lazyNodes = $('.lazy-img img');
			$(lazyNodes).unveil(0, function () {
				if (isIE() && isIE() < 9) {
					$(this).load().addClass("lazy-loaded");
				} else {
					$(this).load(function () { $(this).addClass("lazy-loaded"); });
				}
			});
			$(window).on('load', function () {
				$(window).trigger('lookup.unveil');
			});
		}

		if (hasOwl && typeof $.fn.owlCarousel === 'function') {
			$('.owl-carousel').owlCarousel({
				margin: 30,
				smartSpeed: 450,
				loop: false,
				dots: true,
				dotsEach: 1,
				nav: false,
				responsive: {
					0: { items: 1 },
					768: { items: 2 },
					980: { items: 3 }
				}
			});
		}

		if (hasCamera && typeof $.fn.camera === 'function') {
			$('#camera').camera({
				autoAdvance: true,
				height: '32.03125%',
				minHeight: '300px',
				pagination: false,
				thumbnails: false,
				playPause: false,
				hover: false,
				loader: 'none',
				navigation: true,
				navigationHover: false,
				mobileNavHover: false,
				fx: 'simpleFade'
			});
		}
	}).catch(function () {
		// Fail-safe: keep core page visible even if optional scripts fail to load.
		$("#copyright-year").text((new Date).getFullYear());
	});
}

onDomReady(function () {
	initPageFeatures();

	// IPad/IPhone
	var viewportmeta = document.querySelector && document.querySelector('meta[name="viewport"]'),
		ua = navigator.userAgent,

		gestureStart = function () {
			viewportmeta.content = "width=device-width, minimum-scale=0.25, maximum-scale=1.6, initial-scale=1.0";
		},

		scaleFix = function () {
			if (viewportmeta && /iPhone|iPad/.test(ua) && !/Opera Mini/.test(ua)) {
				viewportmeta.content = "width=device-width, minimum-scale=1.0, maximum-scale=1.0";
				document.addEventListener("gesturestart", gestureStart, false);
			}
		};

	scaleFix();
	// Menu Android
	if (window.orientation != undefined) {
		var regM = /ipod|ipad|iphone/gi,
			result = ua.match(regM);
		if (!result) {
			$('.sf-menus li').each(function () {
				if ($(">ul", this)[0]) {
					$(">a", this).toggle(
						function () {
							return false;
						},
						function () {
							window.location.href = $(this).attr("href");
						}
					);
				}
			})
		}
	}
});
