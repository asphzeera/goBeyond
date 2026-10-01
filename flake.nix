{
  description = "goBeyond - Minimalist Closed-Loop Habit & Identity App";

  inputs = {
    nixpkgs.url = "github:NixOS/nixpkgs/nixos-unstable";
  };

  outputs = { self, nixpkgs }:
    let
      systems = [ "x86_64-linux" "aarch64-linux" "x86_64-darwin" "aarch64-darwin" ];
      forEachSystem = f: nixpkgs.lib.genAttrs systems (system: f (import nixpkgs { inherit system; }));
    in
    {
      devShells = forEachSystem (pkgs: {
        default = pkgs.mkShell {
          packages = with pkgs; [
            nodejs_22
            corepack
            git
          ];

          shellHook = ''
            echo "🚀 Bem-vindo ao ambiente de desenvolvimento do goBeyond!"
            echo "Node: $(node --version)"
            echo "NPM: $(npm --version)"
          '';
        };
      });
    };
}
