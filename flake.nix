{
  description = "goBeyond - Minimalist Closed-Loop Habit & Identity App";

  inputs = {
    nixpkgs.url = "github:NixOS/nixpkgs/nixos-unstable";
  };

  outputs = { self, nixpkgs }:
    let
      systems = [ "x86_64-linux" "aarch64-linux" ];
      forEachSystem = f: nixpkgs.lib.genAttrs systems (system: f (import nixpkgs {
        inherit system;
        config = {
          allowUnfree = true;
          android_sdk.accept_license = true;
        };
      }));
    in
    {
      devShells = forEachSystem (pkgs:
        let
          androidComposition = pkgs.androidenv.composeAndroidPackages {
            buildToolsVersions = [ "35.0.0" "36.0.0" ];
            platformVersions = [ "35" "36" ];
            includeNDK = false;
            useGoogleAPIs = false;
          };
          androidSdk = androidComposition.androidsdk;

          fhs = pkgs.buildFHSEnv {
            name = "android-env";
            targetPkgs = pkgs: with pkgs; [
              nodejs_22
              corepack
              git
              jdk17
              androidSdk
              android-tools
              zlib
              ncurses5
              glibc
              gcc
              pkg-config
              cmake
              gnumake
            ];
            multiPkgs = pkgs: with pkgs; [
              zlib
            ];
            profile = ''
              WRITABLE_SDK="$HOME/.android-sdk"
              mkdir -p "$WRITABLE_SDK"
              for item in build-tools platform-tools platforms licenses; do
                if [ -d "${androidSdk}/libexec/android-sdk/$item" ] && [ ! -e "$WRITABLE_SDK/$item" ]; then
                  ln -s "${androidSdk}/libexec/android-sdk/$item" "$WRITABLE_SDK/$item"
                fi
              done
              export ANDROID_HOME="$WRITABLE_SDK"
              export ANDROID_SDK_ROOT="$WRITABLE_SDK"
              export JAVA_HOME="${pkgs.jdk17}"
              export PATH="$ANDROID_HOME/platform-tools:$PATH"
            '';
            runScript = "bash";
          };

          buildApk = pkgs.writeShellScriptBin "build-apk" ''
            set -e
            PROJECT_ROOT="$(pwd)"
            echo "🔨 [goBeyond] Iniciando compilação local do APK..."
            
            if [ ! -d "$PROJECT_ROOT/android" ]; then
              echo "⚙️ Gerando diretório nativo Android com prebuild..."
              npx expo prebuild --platform android --no-install
            fi

            ${fhs}/bin/android-env -c "
              set -e
              WRITABLE_SDK=\"\$HOME/.android-sdk\"
              mkdir -p \"\$WRITABLE_SDK\"
              for item in build-tools platform-tools platforms licenses; do
                if [ -d '${androidSdk}/libexec/android-sdk/'\"\$item\" ] && [ ! -e \"\$WRITABLE_SDK/\$item\" ]; then
                  ln -s '${androidSdk}/libexec/android-sdk/'\"\$item\" \"\$WRITABLE_SDK/\$item\"
                fi
              done

              export ANDROID_HOME=\"\$WRITABLE_SDK\"
              export ANDROID_SDK_ROOT=\"\$WRITABLE_SDK\"
              export JAVA_HOME='${pkgs.jdk17}'
              export PATH=\"\$ANDROID_HOME/platform-tools:\$PATH\"

              cd '$PROJECT_ROOT/android'
              ./gradlew assembleRelease --no-daemon
            "

            echo ""
            echo "🎉 [goBeyond] APK gerado com sucesso!"
            echo "📍 Arquivo: $PROJECT_ROOT/android/app/build/outputs/apk/release/app-release.apk"
          '';

          buildApkDebug = pkgs.writeShellScriptBin "build-apk-debug" ''
            set -e
            PROJECT_ROOT="$(pwd)"
            echo "🔨 [goBeyond] Iniciando compilação local do APK (Debug)..."
            
            if [ ! -d "$PROJECT_ROOT/android" ]; then
              echo "⚙️ Gerando diretório nativo Android com prebuild..."
              npx expo prebuild --platform android --no-install
            fi

            ${fhs}/bin/android-env -c "
              set -e
              WRITABLE_SDK=\"\$HOME/.android-sdk\"
              mkdir -p \"\$WRITABLE_SDK\"
              for item in build-tools platform-tools platforms licenses; do
                if [ -d '${androidSdk}/libexec/android-sdk/'\"\$item\" ] && [ ! -e \"\$WRITABLE_SDK/\$item\" ]; then
                  ln -s '${androidSdk}/libexec/android-sdk/'\"\$item\" \"\$WRITABLE_SDK/\$item\"
                fi
              done

              export ANDROID_HOME=\"\$WRITABLE_SDK\"
              export ANDROID_SDK_ROOT=\"\$WRITABLE_SDK\"
              export JAVA_HOME='${pkgs.jdk17}'
              export PATH=\"\$ANDROID_HOME/platform-tools:\$PATH\"

              cd '$PROJECT_ROOT/android'
              ./gradlew assembleDebug --no-daemon
            "

            echo ""
            echo "🎉 [goBeyond] APK Debug gerado com sucesso!"
            echo "📍 Arquivo: $PROJECT_ROOT/android/app/build/outputs/apk/debug/app-debug.apk"
          '';
        in
        {
          default = pkgs.mkShell {
            packages = with pkgs; [
              nodejs_22
              corepack
              git
              jdk17
              androidSdk
              android-tools
              fhs
              buildApk
              buildApkDebug
            ];
            shellHook = ''
              WRITABLE_SDK="$HOME/.android-sdk"
              mkdir -p "$WRITABLE_SDK"
              for item in build-tools platform-tools platforms licenses; do
                if [ -d "${androidSdk}/libexec/android-sdk/$item" ] && [ ! -e "$WRITABLE_SDK/$item" ]; then
                  ln -s "${androidSdk}/libexec/android-sdk/$item" "$WRITABLE_SDK/$item"
                fi
              done
              export ANDROID_HOME="$WRITABLE_SDK"
              export ANDROID_SDK_ROOT="$WRITABLE_SDK"
              export JAVA_HOME="${pkgs.jdk17}"
              export PATH="$ANDROID_HOME/platform-tools:$PATH"
              echo "🚀 Bem-vindo ao ambiente de desenvolvimento do goBeyond!"
              echo "Comandos disponíveis:"
              echo "  • build-apk        -> Compila o APK (Release) localmente de forma 100% automatizada"
              echo "  • build-apk-debug  -> Compila o APK (Debug) localmente"
              echo "  • android-env      -> Abre um shell FHS com Android SDK e ferramentas nativas"
              echo "  • npm start        -> Inicia o servidor Expo"
            '';
          };
        }
      );
    };
}
