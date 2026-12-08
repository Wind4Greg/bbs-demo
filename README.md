# bbs-demo

I'm using Vue 3 in Vite.

Now installing my BBS signature library from NPM, i.e., `npm install --save @grottonetworking/bbs-signatures`.

Prior to this I was using this approach [installing local module with npm](https://stackoverflow.com/questions/8088795/installing-a-local-module-using-npm) to link in my BBS signature library, in particular use the command:

`npm link ../BBSLibrary`

After not working on this for a while I used `npm unlink @grottonetworking/bbs-signatures` then `npm link @grottonetworking/bbs-signatures` to get things to update. I also ran `npm link` in the main directory of the BBS library project.


Note that it was important to add the line `"exports": "./lib/BBS.js"` to the `package.json` file of the BBS library that I'm developing. This allowed Vite to find it. See [article](https://stackoverflow.com/questions/68572936/what-is-the-difference-between-main-and-module-vs-exports-in-package-json)and they reference [node.js: package entry points](https://nodejs.org/api/packages.html#package-entry-points).

## Recommended IDE Setup

[VSCode](https://code.visualstudio.com/) + [Volar](https://marketplace.visualstudio.com/items?itemName=Vue.volar) (and disable Vetur) + [TypeScript Vue Plugin (Volar)](https://marketplace.visualstudio.com/items?itemName=Vue.vscode-typescript-vue-plugin).

## Customize configuration

See [Vite Configuration Reference](https://vitejs.dev/config/).

## Project Setup

```sh
npm install
```

### Compile and Hot-Reload for Development

```sh
npm run dev
```

### Compile and Minify for Production

```sh
npm run build
```

## BLS48-581 version

The [bls48-demo/](bls48-demo/) folder holds a separate copy of this demo that
runs BBS over the BLS48-581 curve, using the experimental BLS48-581 work in the
BBS library. It has its own `package.json` and builds separately; see its
README.
