#!/usr/bin/env python3
"""Fast structural checks of the standalone ZIP; run after export-beeline.py."""

import json
import importlib.util
import os
from pathlib import Path
import subprocess
from urllib.parse import urlsplit
import unittest
import xml.etree.ElementTree as ET
import zipfile

ROOT = Path(__file__).resolve().parents[1]
ZIP = ROOT / "generated-artifacts/beeline-apk.zip"
ANDROID_PROJECT = os.environ.get("BEELINE_VERIFY_DIR")


class StandaloneExportTests(unittest.TestCase):
    def test_night_theme_speed_position_and_launcher_icon(self):
        config = self.obj("app.json")["expo"]
        self.assertEqual(config["userInterfaceStyle"], "dark")
        self.assertEqual(config["backgroundColor"], "#212021")
        self.assertEqual(config["icon"], "./assets/images/icon.png")
        self.assertEqual(config["splash"]["image"], config["icon"])
        self.assertIn(config["icon"].removeprefix("./"), self.names)
        adaptive = config["android"]["adaptiveIcon"]
        self.assertIn(adaptive["foregroundImage"].removeprefix("./"), self.names)
        self.assertEqual(adaptive["backgroundColor"], "#f7d742")
        app = self.text("app/index.tsx")
        self.assertIn("require('@/assets/images/icon.png')", app)
        telemetry = app.split('<View style={styles.telemetryRow}>', 1)[1].split(
            '<Text style={[styles.demoNote', 1)[0]
        self.assertLess(telemetry.index("VELOCIDADE"), telemetry.index("RUMO GPS"))
        self.assertLess(telemetry.index("RUMO GPS"), telemetry.index("RESTANTE AO DESTINO"))
        self.assertIn("Math.round(speedKmh)", telemetry)
        self.assertEqual(app.count("Math.round(speedKmh)"), 1)
        controls = app.split('<View style={[styles.speedCard,', 1)[1]
        self.assertIn("GPS · VELOCIDADE E RUMO", controls)
        self.assertIn('testID="speed-tracking-toggle"', controls)
        self.assertIn("colors.dark", self.text("hooks/useColors.ts"))
        self.assertNotIn("useColorScheme", self.text("hooks/useColors.ts"))
        palette = self.text("constants/colors.ts")
        self.assertIn("foreground: '#dedede'", palette)
        self.assertIn("mutedForeground: '#9b9b9b'", palette)
        self.assertIn("primary: '#f7d742'", palette)
        self.assertIn("color: '#ffffff' }]}>PetitGPS", app)
        self.assertIn("color: '#9e9e9e' }]}>NAVEGADOR ESP32", app)

    def test_workspace_source_is_eas_ready_for_updated_android_apk(self):
        source = json.loads((ROOT / "artifacts/beeline-navigator/app.json").read_text())["expo"]
        eas = json.loads((ROOT / "artifacts/beeline-navigator/eas.json").read_text())
        self.assertEqual(source["owner"], "piposynco-team")
        self.assertEqual(source["android"]["package"], "app.beeline.navigator")
        self.assertEqual(source["android"]["versionCode"], 2)
        self.assertEqual(
            source["extra"]["eas"]["projectId"],
            "ee288c28-faa0-4bae-91d9-5afa87c575b2",
        )
        self.assertEqual(eas["build"]["preview"]["distribution"], "internal")
        self.assertEqual(eas["build"]["preview"]["android"]["buildType"], "apk")
        self.assertEqual(eas["build"]["preview"]["pnpm"], "10.26.1")
        template = json.loads((ROOT / "scripts/beeline-export/eas.json").read_text())
        self.assertEqual(eas, template)

    def test_compass_route_sources_match_current_app(self):
        base = "modules/beeline-android/android/src/main/java/expo/modules/beeline/"
        files = [
            "lib/heading.ts", "lib/speed-task.android.ts", "app/index.tsx",
            base + "RouteSummary.kt", base + "BeeLineAndroidModule.kt",
            base + "BeeLineNotificationListenerService.kt",
        ]
        for name in files:
            self.assertIn(name, self.names)
            self.assertEqual(self.zip.read(name),
                             (ROOT / "artifacts/beeline-navigator" / name).read_bytes())

    @classmethod
    def setUpClass(cls):
        cls.zip = zipfile.ZipFile(ZIP)
        cls.names = set(cls.zip.namelist())

    @classmethod
    def tearDownClass(cls):
        cls.zip.close()

    def text(self, name):
        return self.zip.read(name).decode()

    def obj(self, name):
        return json.loads(self.text(name))

    def test_self_contained_package(self):
        required = {
            "package.json", "app.json", "eas.json",
            "plugins/with-beeline-android.js",
            "modules/beeline-android/android/build.gradle",
            "README.md",
        }
        self.assertTrue(required <= self.names, required - self.names)
        self.assertFalse(any(name.startswith("beeline-apk/") for name in self.names))

        forbidden_files = {"package-lock.json", "pnpm-lock.yaml", ".npmrc"}
        forbidden_root_dirs = {"node_modules", ".expo", "android", "ios",
                               "server", "scripts", ".replit-artifact"}
        for name in self.names:
            parts = Path(name).parts
            self.assertNotIn(Path(name).name, forbidden_files, name)
            self.assertFalse(parts and parts[0] in forbidden_root_dirs, name)
            self.assertNotIn("node_modules", parts, name)
            self.assertNotIn(".expo", parts, name)

        package = self.obj("package.json")
        self.assertEqual(package["name"], "beeline-apk")
        self.assertEqual(package["dependencies"]["@tanstack/react-query"], "^5.90.21")
        self.assertIn("expo", package["dependencies"])
        self.assertIn("react-native", package["dependencies"])
        self.assertIn("expo-system-ui", package["dependencies"])
        self.assertIn("typescript", package["devDependencies"])
        self.assertNotIn("references", self.obj("tsconfig.json"))
        for name in self.names:
            if name.endswith((".json", ".js", ".ts", ".tsx")):
                for token in ("workspace:", "catalog:", "REPLIT_", "@workspace/"):
                    self.assertNotIn(token, self.text(name), (name, token))

    def test_internal_validation_lock_stays_out_of_zip(self):
        self.assertNotIn("package-lock.json", self.names)
        lock = json.loads((ROOT / "scripts/beeline-export/package-lock.json").read_text())
        self.assertEqual(lock["lockfileVersion"], 3)
        for name, entry in lock["packages"].items():
            self.assertFalse(entry.get("link"), name)
            if "resolved" in entry:
                url = urlsplit(entry["resolved"])
                self.assertEqual(url.scheme, "https")
                self.assertEqual(url.netloc, "registry.npmjs.org")
        package = self.obj("package.json")
        # These binaries were excluded by root overrides, not by this export.
        self.assertNotIn("overrides", package)
        self.assertNotIn("resolutions", package)
        for unused in ("expo-image-picker", "expo-blur", "expo-glass-effect",
                       "expo-image", "expo-linear-gradient", "expo-symbols",
                       "expo-web-browser", "react-native-svg", "zod", "zod-validation-error"):
            self.assertNotIn(unused, package["dependencies"])
        self.assertNotIn("expo-modules-core", package["dependencies"])
        self.assertIn("node_modules/expo-modules-core", lock["packages"])

    def test_private_registry_rejected_and_normalization_preserves_integrity(self):
        spec = importlib.util.spec_from_file_location("export_beeline",
                                                      ROOT / "scripts/export-beeline.py")
        exporter = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(exporter)
        lock = {"packages": {"node_modules/example": {
            "version": "1.0.0", "integrity": "sha512-example",
            "resolved": "http://package-firewall.replit.internal/npm/example/-/example-1.0.0.tgz",
        }}}
        with self.assertRaises(ValueError):
            exporter.validate_public_lock(lock)
        fixed = exporter.normalize_public_lock(lock)["packages"]["node_modules/example"]
        self.assertEqual(fixed["resolved"],
                         "https://registry.npmjs.org/example/-/example-1.0.0.tgz")
        self.assertEqual(fixed["version"], "1.0.0")
        self.assertEqual(fixed["integrity"], "sha512-example")
        fixed["resolved"] = "https://another-private-mirror.invalid/example.tgz"
        with self.assertRaises(ValueError):
            exporter.validate_public_lock(lock)

    def test_native_module_and_public_imports(self):
        self.assertIn("from 'expo';", self.text("modules/beeline-android/index.ts"))
        self.assertIn("require('expo/config-plugins')",
                      self.text("plugins/with-beeline-android.js"))
        self.assertIn("modules/beeline-android/android/build.gradle", self.names)
        for source in ("BeeLineAndroidModule.kt", "BeeLineNotificationListenerService.kt"):
            self.assertIn("modules/beeline-android/android/src/main/java/expo/modules/beeline/"
                          + source, self.names)
        self.assertEqual(self.obj("modules/beeline-android/expo-module.config.json")
                         ["android"]["modules"], ["expo.modules.beeline.BeeLineAndroidModule"])
        for filename in (".gitignore", ".easignore"):
            lines = self.text(filename).splitlines()
            self.assertIn("/android/", lines)
            self.assertNotIn("android/", lines)
        self.assertIn("lib/speed-task.android.ts", self.names)

    def test_ble_discovery_contract(self):
        native = self.text(
            "modules/beeline-android/android/src/main/java/expo/modules/beeline/"
            "BeeLineAndroidModule.kt")
        self.assertNotIn("ScanFilter.Builder()", native)
        self.assertIn("result.scanRecord?.deviceName", native)
        self.assertIn("result.scanRecord?.serviceUuids", native)
        self.assertIn('if (!advertisedService && deviceName != "PetitGPS-ESP32") return', native)
        self.assertIn("scanCallback !== this", native)
        self.assertIn("if (deviceFound)", native)
        self.assertIn("7b1e0001-6d2a-4f7a-9c21-8e8a4b12a001", native)
        self.assertIn("7b1e0002-6d2a-4f7a-9c21-8e8a4b12a001", native)

    def test_maps_notification_lifecycle(self):
        service = self.text(
            "modules/beeline-android/android/src/main/java/expo/modules/beeline/"
            "BeeLineNotificationListenerService.kt")
        self.assertIn("override fun onListenerConnected()", service)
        self.assertIn("activeNotifications", service)
        self.assertIn('put("notificationKey", sbn.key)', service)
        self.assertIn('JSONObject(current).optString("notificationKey") == sbn.key', service)
        self.assertIn("if (!removedCurrent) return", service)
        self.assertIn(".filterNot { it.key == sbn.key }", service)
        app = self.text("app/index.tsx")
        self.assertIn("addMapsNotificationListener", app)
        self.assertIn("Notificação do Maps não reconhecida", app)
        self.assertNotIn("Ver texto recebido do Maps", app)
        self.assertNotIn("MapsDiagnostic", app)
        self.assertNotIn("sendDiagnostic", app)
        self.assertIn("notification.iconManeuver", app)
        self.assertIn("MapsArrowRecognizer.recognize", service)
        matcher = self.text(
            "modules/beeline-android/android/src/main/java/expo/modules/beeline/ArrowMatcher.kt")
        self.assertIn("ManeuverCatalog.samples", matcher)
        catalog = self.text(
            "modules/beeline-android/android/src/main/java/expo/modules/beeline/ManeuverCatalog.kt")
        for maneuver in ("straight", "left", "right"):
            self.assertIn('"' + maneuver + '" to', catalog)

    def test_opt_in_arrow_capture_is_local_bounded_and_reviewable(self):
        store = self.text(
            "modules/beeline-android/android/src/main/java/expo/modules/beeline/ArrowCaptureStore.kt")
        self.assertIn("14L * 24 * 60 * 60 * 1000", store)
        self.assertIn("MAX_SAMPLES = 120", store)
        self.assertIn("MAX_JSON_CHARS = 200_000", store)
        self.assertIn("SharedPreferences", store)
        self.assertIn("fun label(", store)
        self.assertIn("fun shareExport(", store)
        self.assertIn("fun clear(", store)
        manifest = self.text("modules/beeline-android/android/src/main/AndroidManifest.xml")
        self.assertIn("ArrowCaptureExpiryReceiver", manifest)
        self.assertIn("androidx.core.content.FileProvider", manifest)
        ui = self.text("components/ArrowCapturePanel.tsx")
        for value in ("roundabout", "unknown", "Parar e revisar amostras", "maneuverIds"):
            self.assertIn(value, ui)
        self.assertIn("Nada é enviado automaticamente", ui)

    def test_maneuver_catalog_and_official_references_are_shipped(self):
        catalog = self.obj("lib/maneuver-catalog.json")
        self.assertEqual(len(catalog["maneuvers"]), 20)
        self.assertIn("developers.google.com", catalog["references"]["maneuvers"])
        for path in ("docs/navigation/MANOBRAS.md", "docs/navigation/ICONES-FALTANTES.md",
                     "docs/navigation/google-maneuvers-reference.json", "lib/maneuver-previews.json"):
            self.assertIn(path, self.names)
        ui = self.text("components/ManeuverCatalogPanel.tsx")
        self.assertIn("Enviar teste", ui)
        self.assertIn("Confirmar e testar", ui)

    def test_android_and_eas_configuration(self):
        config = self.obj("app.json")["expo"]
        self.assertEqual(config["android"]["package"], "app.beeline.navigator")
        self.assertEqual(config["name"], "PetitGPS")
        self.assertEqual(config["owner"], "piposynco-team")
        self.assertEqual(config["extra"]["eas"]["projectId"],
                         "ee288c28-faa0-4bae-91d9-5afa87c575b2")
        blocked = config["android"]["blockedPermissions"]
        self.assertIn("android.permission.RECORD_AUDIO", blocked)
        self.assertIn("android.permission.READ_EXTERNAL_STORAGE", blocked)
        location = next(p[1] for p in config["plugins"] if isinstance(p, list)
                        and p[0] == "expo-location")
        self.assertTrue(location["isAndroidBackgroundLocationEnabled"])
        self.assertTrue(location["isAndroidForegroundServiceEnabled"])
        eas = self.obj("eas.json")
        self.assertEqual(eas["cli"]["appVersionSource"], "local")
        self.assertEqual(eas["build"]["preview"]["android"]["buildType"], "apk")
        self.assertEqual(eas["build"]["preview"]["distribution"], "internal")
        self.assertEqual(eas["build"]["preview"]["node"], "22.13.0")
        self.assertEqual(eas["build"]["preview"]["pnpm"], "10.26.1")
        self.assertEqual(eas["cli"]["version"], ">= 5.9.0")
        self.assertEqual(eas["build"]["production"], {})
        self.assertNotIn("EAS_PNPM_FILTER_WORKSPACE", self.text("eas.json"))

    def test_fresh_install_instructions(self):
        readme = self.text("README.md")
        self.assertIn("npm install --registry=https://registry.npmjs.org", readme)
        self.assertIn("npx expo install --check", readme)
        self.assertIn("@piposynco-team/beeline-navigator", readme)
        self.assertIn("perfil `preview`", readme)
        self.assertNotIn("eas-cli", readme)


@unittest.skipUnless(ANDROID_PROJECT, "Set BEELINE_VERIFY_DIR after prebuild/export")
class GeneratedAndroidTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.project = Path(ANDROID_PROJECT)
        cls.android = "{http://schemas.android.com/apk/res/android}"
        cls.tools = "{http://schemas.android.com/tools}"
        cls.manifest = ET.parse(
            cls.project / "android/app/src/main/AndroidManifest.xml").getroot()

    def test_generated_permissions(self):
        active = {e.get(self.android + "name")
                  for e in self.manifest.findall("uses-permission")
                  if e.get(self.tools + "node") != "remove"}
        required = {"BLUETOOTH_SCAN", "BLUETOOTH_CONNECT", "ACCESS_FINE_LOCATION",
                    "ACCESS_BACKGROUND_LOCATION", "FOREGROUND_SERVICE_LOCATION"}
        forbidden = {"RECORD_AUDIO", "READ_EXTERNAL_STORAGE", "WRITE_EXTERNAL_STORAGE",
                     "READ_MEDIA_IMAGES", "READ_MEDIA_VIDEO", "READ_MEDIA_AUDIO"}
        self.assertTrue({"android.permission." + p for p in required} <= active)
        self.assertFalse({"android.permission." + p for p in forbidden} & active)
        service = next(e for e in self.manifest.find("application").findall("service")
                       if e.get(self.android + "name") ==
                       "expo.modules.beeline.BeeLineNotificationListenerService")
        self.assertEqual(service.get(self.android + "permission"),
                         "android.permission.BIND_NOTIFICATION_LISTENER_SERVICE")
        self.assertEqual(service.get(self.android + "exported"), "true")
        self.assertEqual(service.find("intent-filter/action").get(self.android + "name"),
                         "android.service.notification.NotificationListenerService")

    def test_native_autolinking(self):
        data = json.loads(subprocess.check_output(
            ["npx", "--no-install", "expo-modules-autolinking", "resolve",
             "--platform", "android", "--json"], cwd=self.project, text=True))
        modules = [m for m in data["modules"] if m["packageName"] == "beeline-android"]
        self.assertEqual(len(modules), 1)
        self.assertTrue(any(m["classifier"] == "expo.modules.beeline.BeeLineAndroidModule"
                            for p in modules[0]["projects"] for m in p["modules"]))
        source = self.project / "modules/beeline-android/android"
        self.assertEqual(Path(modules[0]["projects"][0]["sourceDir"]), source)

    def test_application_id_and_android_bundle(self):
        gradle = (self.project / "android/app/build.gradle").read_text()
        self.assertIn("applicationId 'app.beeline.navigator'", gradle)
        self.assertTrue(list((self.project / "bundle-check/_expo/static/js/android")
                             .glob("*.hbc")))


if __name__ == "__main__":
    unittest.main(verbosity=2)
