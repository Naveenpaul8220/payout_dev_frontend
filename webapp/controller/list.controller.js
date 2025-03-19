sap.ui.define(
  [
    "sap/ui/model/json/JSONModel",
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/ui/model/Sorter",
    "sap/m/MessageBox",
    "sap/m/MessageToast",
    "sap/m/Button",
    "sap/m/library",
    "sap/suite/ui/commons/library",
    "sap/suite/ui/commons/networkgraph/Node",
    "sap/m/ComboBox",
    "sap/ui/core/Item",
    "sap/ui/core/BusyIndicator",
    "sap/f/library",
    "sap/ui/core/HTML",
  ],
  function (
    JSONModel,
    Controller,
    Filter,
    FilterOperator,
    Sorter,
    MessageBox,
    MessageToast,
    Button,
    mobileLibrary,
    suiteLibrary,
    Node,
    ComboBox,
    Item,
    BusyIndicator,
    fioriLibrary,
    HTML
  ) {
    "use strict";
    var iNodeKey = 0;

    var ButtonType = mobileLibrary.ButtonType;
    var ElementStatus = suiteLibrary.networkgraph.ElementStatus;
    return Controller.extend("payoutdev.controller.list", {
      onInit: function () {
        
        var oData = {
          nodes: [
            {
              id: "node0",
              label: "Start",
              type: "Standard",
              shape: "Circle",
              status: "Success",
              icon: "sap-icon://begin",
            },
          ],
          lines: [],
          stages: [{ id: "None", name: "None" }],
        };

        // Set up a global model and attach it to the view
        this.globalModel = this.getOwnerComponent().getModel("globalModel");
        var oModel = new JSONModel(this.globalModel);
        oModel.setSizeLimit(500);
        this.getView().setModel(oModel, "oModel");
        this.URL = this.globalModel.URL;
        //console.log("this.URL", this.URL);
        var oModel = new JSONModel(oData);
        this.getView().setModel(oModel, "oModel");
        this._action = "";
        //   this.getOwnerComponent().getRouter().navTo("list");
        this.oRouter = this.getOwnerComponent().getRouter();
        this._bDescendingSort = false;

        let oGraph = this.getView().byId("graph");
        let oToolbar = this.getView().byId("graph").getToolbar();

        this.oOwnerComponent = this.getOwnerComponent();
        this.oRouterr =
          sap.ui.core.UIComponent.getRouterFor(this).getRoute("list");
        this.oRouterr.attachMatched(this.onRouteMatched, this);
        let that = this;
        // Initialize variables
        that.selectedItem = null;
        // oToolbar.insertContent(new Button("refreshButton", {
        // 	type: ButtonType.Transparent,
        // 	icon: "sap-icon://refresh",
        // 	press: this.refreshGraph.bind(oGraph)
        // }));

        // 		// Create a new ComboBox
        // 		oToolbar.insertContent( new ComboBox({
        //     id: "myComboBox",
        //     width: "200px",
        // 	placeholder:"Select the API",
        //     items: [
        //         new Item({ key: "item1", text: "E-Mail Trigger" }),
        //         new Item({ key: "item2", text: "Approvals" }),
        //         // new Item({ key: "item3", text: "Item 3" })
        //     ],
        //     // change: function(oEvent) {
        //     //     var selectedItem = oEvent.getParameters().value;
        // 	// 	that.selectedItem = selectedItem;
        // 	// 	//console.log("selectedItem", this.selectedItem);
        //     // }
        // 	change: (oEvent) => {
        // 		this.selectedItem = oEvent.getParameters().value;
        // 	}

        // }));
        // Create and insert the ToolbarSpacer into the toolbar
        // oToolbar.insertContent(new sap.m.ToolbarSpacer());

        // oToolbar.insertContent(new Button("refreshButton", {
        // 	type: ButtonType.Transparent,
        // 	icon: "sap-icon://refresh",
        // 	press: this.onInit.bind(this)
        // }));

        oToolbar.insertContent(
          new Button("stopButton", {
            type: ButtonType.Transparent,
            icon: "sap-icon://stop",
            press: this.onPressStop.bind(this),
          })
        );

        oToolbar.insertContent(
          new Button("statusButton", {
            type: ButtonType.Transparent,
            icon: "sap-icon://status-inactive",
            press: this.onRhombusPress.bind(this),
          })
        );

        oToolbar.insertContent(
          new Button({
            id: "emailButton",
            type: ButtonType.Transparent,
            //enabled: false,
            icon: "sap-icon://email",
            press: this.onMailPress.bind(this),
          })
        );
        oToolbar.insertContent(
          new Button("dimensionButton", {
            type: ButtonType.Transparent,
            icon: "sap-icon://dimension",
            press: this.onPressStage.bind(this),
          })
        );

        oToolbar.insertContent(
          new Button("beginButton", {
            type: ButtonType.Transparent,
            enabled: false,
            icon: "sap-icon://begin",
            // press: this.refreshGraph.bind(oGraph)
          })
        );
        // this._createQUILJSContainer();
        // this.onMailBodyLoad();
      },

      onRouteMatched: function (oEvent) {
        // Retrieve parameters from the route
        var oArguments = oEvent.getParameter("arguments");
        //console.log("oArguments", oArguments);
        let ID = oArguments.workflow;
        this.ID = ID;
        // console.log("ID", ID);
        // console.log("roleid", roleid);
        let that = this;

        // that.roleid = roleid;

        // let that = this;
        // roleid = parseInt(roleid);
        // console.log("roleid", ID);
        // if (roleid == "null") {
        // 	let data = [];
        // 	let oModelGetmail = new JSONModel(data);
        // that.getView().setModel(oModelGetmail, "oModelGetmail");
        // } else {
        // let roledata = {
        // 	"ROLE_ID": [roleid]
        // }
        //console.log("roledata", roledata);
        if (/^\d+$/.test(ID)) {
          BusyIndicator.show(0);
          jQuery.ajax({
            type: "GET",
            headers: {
              auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
            },
            contentType: "application/json",
            url: that.URL + `/workflow_get?wf_id=${ID}`,
            dataType: "json",
            // data: JSON.stringify(roledata),
            contentType: "application/json",
            success: function (data) {
              //console.log("data", data);
              that.globalModel.role_id = data.role_id;
              that.globalModel.Stage = data.stage;
              that.created_by = data.created_by;
              that.created_at = data.created_at;
              that.byId("idinput").setValue(ID);
              that.byId("name").setValue(data.name);
              that.byId("name").setEnabled(false);
              that.byId("desc").setValue(data.description);
              that.byId("desc").setEnabled(false);
              //console.log("role_id", data.name);
              BusyIndicator.hide();

              var oModel = new JSONModel(data);
              that.getView().setModel(oModel, "oModel");
              // console.log("oModelGetmail", data);
            },
            error: function (e) {
              BusyIndicator.hide();
              console.log("error", e);
            },
          });
        } else if (ID == "new") {
          var empty = {
            nodes: [
              {
                id: "node0",
                label: "Start",
                type: "Standard",
                shape: "Circle",
                status: "Success",
                icon: "sap-icon://begin",
              },
            ],
            lines: [],
            stages: [{ id: "None", name: "None" }],
          };
          var oModel = new JSONModel(empty);
          that.getView().setModel(oModel, "oModel");

          that.globalModel.role_id = "new";
          that.globalModel.Stage = "new";
          that.byId("idinput").setValue("");
          that.byId("name").setValue("");
          that.byId("name").setEnabled(true);
          that.byId("desc").setValue("");
          that.byId("desc").setEnabled(true);
        }
      },
      addNode: function () {
        this.addNode(
          new Node({
            key: "customNode" + ++iNodeKey,
            title: "Custom node " + iNodeKey,
            icon: "sap-icon://wrench",
            status: ElementStatus.Success,
          })
        );
      },
      refreshGraph: function () {
        this.invalidate();
      },
      onListItemPress: function (oEvent) {
        var oStageView = this.getView().byId("Stage");
        var oMailView = this.getView().byId("MailView");

        // Hide both views initially
        oStageView.setVisible(false);
        oMailView.setVisible(false);

        if (oEvent.getSource().getIcon() == "sap-icon://dimension") {
          oStageView.setVisible(true);
          this.oRouter.navTo("detail1", {
            layout: fioriLibrary.LayoutType.TwoColumnsBeginExpanded,
          });
          if (this.globalModel.Stage == "new") {
            let that = this;
          BusyIndicator.show(0);
          jQuery.ajax({
            type: "GET",
            headers: {
              auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
            },
            contentType: "application/json",
            url: that.URL + "/getWorkflowStages",
            dataType: "json",
            success: function (data) {
              BusyIndicator.hide();
              let oModelGetStage = new JSONModel(data);
              that.getView().setModel(oModelGetStage, "oModelGetStage");
              // console.log("oModelGetStage", oModelGetStage);
            },
            error: function (e) {
              BusyIndicator.hide();
              
              console.log("error", e);
            },
          });
            this.byId("trigger").setSelectedKey("");
            this.byId("trigger").setEnabled(true);
          } else {
            // console.log("this.globalModel.Stage", this.globalModel.Stage);
            this.byId("trigger").setEnabled(false);
            this.byId("trigger").setSelectedKey(this.globalModel.Stage);
            
          }
        } else if (oEvent.getSource().getIcon() == "sap-icon://email") {
          oMailView.setVisible(true);
          var oNextUIState = "TwoColumnsBeginExpanded";
          this.oRouter.navTo("detail1", { layout: oNextUIState });
        //  console.log("this.globalModel.role_id", this.globalModel.role_id);
          
          let that = this;
          BusyIndicator.show(0);
          jQuery.ajax({
            type: "GET",
            headers: {
              auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
            },
            contentType: "application/json",
            url: that.URL + "/getpayoutroles",
            dataType: "json",
            success: function (data) {
              BusyIndicator.hide();
              let roleids = that.globalModel.role_id;
              data.data.forEach((role) => {
                if (roleids.includes(role.BTP_DESCRIPTION)) {
                  role.selected = true;
                } else {
                  role.selected = false;
                }
              });
              let oModelGetRoles = new JSONModel(data.data);
              that.getView().setModel(oModelGetRoles, "oModelGetRoles");
              // that._createQUILJSContainer();
            },
            error: function (e) {
              BusyIndicator.hide();
              console.log("error", e);
            },
          });
          this.onMailBodyLoad();
        }
      },
      // _createQUILJSContainer: function () {
      //   var oVBox = this.byId("QuilJSimplement");
      //   if (!document.getElementById('editor')) {
      //     var oHtml = new sap.ui.core.HTML({
      //       content: '<div id="editor"></div>',
      //       afterRendering: function () {
      //         this._initializeQuillJS();
      //       }.bind(this)
      //     });
      //     oVBox.addItem(oHtml);
      //   }
      // },
      // _initializeQuillJS: function () {
      //   const container = document.getElementById('editor');
      //   if (container && !container.__quill) {
      //     this.oQuill = new Quill(container, {
      //       theme: 'snow'
      //     });
      //     container.__quill = this.oQuill;
      //   }
      // },

      onMailBodyLoad: function() {
        var that = this;
        jQuery.ajax({
            type: "GET",
            // url: that.URL + "/getMailBodyDescription",
            url: that.URL + `/mb_list?wf_id=${that.ID}`,
            headers: {
                    auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
                  },
            contentType: "application/json",
            success: function(response) {
                if (response.data && response.data.length > 0) {
                    var mailBodyData = response.data[0].description;
                    // that.mailBodyData = mailBodyData
                    that.byId("subject").setValue(response.data[0].name)
                    that.byId("myRTE").setValue(mailBodyData)
                    // console.log("mailBodyData", mailBodyData);
                } else {
                    console.error("No mail body data found.");
                }
            },
            error: function(error) {
                console.error("Error fetching mail body data:", error);
            }
        });
    },


      onOpenmail: function () {
        var oNextUIState = this.getOwnerComponent()
          .getHelper()
          .getNextUIState(1);
        this.oRouter.navTo("openMail", { layout: oNextUIState.layout });
      },
      // onMailTrigger: function () {
      //   let that = this;
      //   BusyIndicator.show(0);
      //   jQuery.ajax({
      //     type: "GET",
      //     headers: {
      //       auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
      //     },
      //     contentType: "application/json",
      //     url:
      //       that.URL +
      //       "/MailTrigger?Email=n.emmanuvelraja@sierradigitalinc.com&Payout_ID=0000614",
      //     dataType: "json",
      //     success: function (data) {
      //       BusyIndicator.hide();
      //       MessageBox.success("E-mail triggred");
      //       //console.log("data", data);
      //     },
      //     error: function (e) {
      //       BusyIndicator.hide();
      //       console.log("error", e);
      //     },
      //   });
      // },
      onPressStage: function () {
        this._action = "stage";
        var oModel = this.getView().getModel("oModel");
        var aNodes = oModel.getProperty("/nodes");
        var aNodeIds = aNodes.map(function (node) {
          return { id: node.id, name: node.label };
        });
        oModel.setProperty("/stages", aNodeIds);
        this._getDialog().open();
      },
      onMailPress: function () {
        this._action = "mailShape";
        var oModel = this.getView().getModel("oModel");
        var aNodes = oModel.getProperty("/nodes");
        var aNodeIds = aNodes.map(function (node) {
          return { id: node.id, name: node.label };
        });
        oModel.setProperty("/stages", aNodeIds);
        this._getDialog().open();
      },
      onRhombusPress: function () {
        this._action = "rhombusShape";
        var oModel = this.getView().getModel("oModel");
        var aNodes = oModel.getProperty("/nodes");
        var aNodeIds = aNodes.map(function (node) {
          return { id: node.id, name: node.label };
        });
        oModel.setProperty("/stages", aNodeIds);
        0;
        this._getDialog().open();
      },

      onPressStop: function () {
        this._action = "stop";
        var oModel = this.getView().getModel("oModel");
        var aNodes = oModel.getProperty("/nodes");
        var aNodeIds = aNodes.map(function (node) {
          return { id: node.id, name: node.label };
        });
        oModel.setProperty("/stages", aNodeIds);
        this._getDialog().open();
      },
      _getDialog: function () {
        if (!this._oDialog) {
          this._oDialog = this.byId("laneDialog");
        }
        return this._oDialog;
      },

      onDialogOk: function () {
        var oInput = this.byId("laneNameInput");
        var sName = oInput.getValue().trim();

        if (!sName) {
          oInput.setValueState("Error");
          MessageToast.show("Name is required");
          return;
        }

        var oModel = this.getView().getModel("oModel");
        var aNodes = oModel.getProperty("/nodes");
        var aLines = oModel.getProperty("/lines");
        // var sSelectedStage = this.byId("parentSelect").getSelectedKey();

        var newNode = {
          id: "",
          label: sName,
          type: "",
          shape: "",
        };

        if (this._action === "node") {
          newNode.id = "node" + aNodes.length.toString();
          newNode.type = "Standard";
          newNode.shape = "Circle";
          newNode.status = "Success";
          newNode.icon = "sap-icon://begin";
        } else if (this._action === "stage") {
          newNode.id = "custom" + aNodes.length.toString();
          newNode.type = "Custom";
          newNode.shape = "Box";
          newNode.status = "Success";
          newNode.icon = "sap-icon://dimension";
          // sap.ui.getCore().byId("emailButton").setEnabled(true);
          // sap.ui.getCore().byId("dimensionButton").setEnabled(false);
        } else if (this._action === "mailShape") {
          newNode.id = "mail" + aNodes.length.toString();
          newNode.type = "Mail";
          newNode.shape = "Box";
          newNode.status = "Warning";
          newNode.icon = "sap-icon://email";
        } else if (this._action === "rhombusShape") {
          newNode.id = "rhombus" + aNodes.length.toString();
          newNode.type = "Rhombus";
          newNode.shape = "Box";
          newNode.status = "Warning";
          newNode.icon = "sap-icon://status-inactive";
        } else if (this._action === "stop") {
          newNode.id = "stop" + aNodes.length.toString();
          newNode.type = "stop";
          newNode.shape = "Circle";
          newNode.status = "Error";
          newNode.icon = "sap-icon://stop";
        }
        aNodes.push(newNode);
        oModel.setProperty("/nodes", aNodes);
        if (aNodes.length > 1) {
          var newLine = {
            from: aNodes[aNodes.length - 2].id,
            to: newNode.id,
          };

          // if (sSelectedStage) {
          // 	newLine.from = sSelectedStage;
          // }

          aLines.push(newLine);
          oModel.setProperty("/lines", aLines);
        }

        if (aNodes.length > 1) {
          var aNodeIds = aNodes.map(function (node) {
            return { id: node.id, name: node.id };
          });
          oModel.setProperty("/stages", aNodeIds);
        }

        oInput.setValueState("None");
        oInput.setValue("");
        this._getDialog().close();
      },
      onDialogCancel: function () {
        var oInput = this.byId("laneNameInput");
        oInput.setValueState("None");
        oInput.setValue("");
        this._getDialog().close();
      },

      onPressSave: function (oEvent) {
        //console.log("this.ID", this.byId("idinput").getValue());

        let ID = this.byId("idinput").getValue();
        //console.log("ID", ID);
        if (ID) {
          let emailtable = this.byId("emailtrigger");
          let selectedItememail = emailtable.getSelectedItems();
          //let roleidnew=[];
          let roleid = [];
          for (let i = 0; i < selectedItememail.length; i++) {
            const element = selectedItememail[i].getCells()[2].getText();
            //	const roleid0 = selectedItem[i].getCells()[0].getText();
            roleid.push(element);
            //	roleidnew.push(roleid0);
          }

          let table = this.byId("graph");
          let selectedItem = table.getNodes();
          let nodesall = [];
          // console.log("selectedItem", selectedItem);
          for (let i = 0; i < selectedItem.length; i++) {
            const nodes = selectedItem[i].getTitle();
            const key = selectedItem[i].getKey();
            const icon = selectedItem[i].getIcon();
            const shape = selectedItem[i].getShape();
            const status = selectedItem[i].getStatus();

            nodesall.push({
              label: nodes,
              id: key,
              icon: icon,
              shape: shape,
              status: status,
            });
          }
          //  console.log("mailid", nodesall);

          let lines = table.getLines();
          //  console.log("lines", lines);
          let linesall = [];
          for (let i = 0; i < lines.length; i++) {
            const linesfrom = lines[i].getFrom();
            const linesto = lines[i].getTo();
            linesall.push({
              from: linesfrom,
              to: linesto,
            });
          }
          //  console.log("mailid", linesall);
          // console.log("this.globalModel.roleid", this.roleid);
          // 			let a = this.globalModel.roleidnew
          // let b = a.split(",")
          // let c = b.map(x => parseInt(x));

          let output = {
            name: this.byId("name").getValue(),
            description: this.byId("desc").getValue(),
            created_by: this.created_by,
            created_at: this.created_at,
            updated_by: this.globalModel.userinfoo,
            flag: 1,
            stage: this.globalModel.Stage,
            role_id: roleid,
            nodes: nodesall,
            lines: linesall,
            mail_flow: this.globalModel.emaillist,
          };

          // console.log("output", output);
          let that = this;
          jQuery.ajax({
            type: "POST",
            headers: {
              auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
            },
            contentType: "application/json",
            url: that.URL + `/workflow_update?wf_id=${ID}`,
            dataType: "json",
            data: JSON.stringify(output),
            contentType: "application/json",
            success: function (data) {
              //console.log("data", data);
              var oNextUIState = "OneColumn";
              that.oRouter.navTo("Routeworkflow_builder", {
                layout: oNextUIState,
              });
              MessageBox.success("Workflow created successfully");
            },
            error: function (e) {
              console.log("error", e);
            },
          });
        } else {
          let name = this.byId("name").getValue();
          let desc = this.byId("desc").getValue();
          if (name && desc) {
            let emailtable = this.byId("emailtrigger");
            let selectedItememail = emailtable.getSelectedItems();
            //let roleidnew=[];
            let roleid = [];
            for (let i = 0; i < selectedItememail.length; i++) {
              const element = selectedItememail[i].getCells()[2].getText();
              //	const roleid0 = selectedItem[i].getCells()[0].getText();
              roleid.push(element);
              //	roleidnew.push(roleid0);
            }

            // console.log("pressnode", this.globalModel.roleid);
            let table = this.byId("graph");
            let selectedItem = table.getNodes();
            let nodesall = [];
            // console.log("selectedItem", selectedItem);
            for (let i = 0; i < selectedItem.length; i++) {
              const nodes = selectedItem[i].getTitle();
              const key = selectedItem[i].getKey();
              const icon = selectedItem[i].getIcon();
              const shape = selectedItem[i].getShape();
              const status = selectedItem[i].getStatus();

              nodesall.push({
                label: nodes,
                id: key,
                icon: icon,
                shape: shape,
                status: status,
              });
            }
            //  console.log("mailid", nodesall);

            let lines = table.getLines();
            //  console.log("lines", lines);
            let linesall = [];
            for (let i = 0; i < lines.length; i++) {
              const linesfrom = lines[i].getFrom();
              const linesto = lines[i].getTo();
              linesall.push({
                from: linesfrom,
                to: linesto,
              });
            }
            //  console.log("mailid", linesall);
            // console.log("this.globalModel.Stage", this.globalModel.Stage);
            // console.log("this.globalModel.roleid", roleid);
            // console.log("this.globalModel.emaillist", this.globalModel.emaillist);
            if (
              this.globalModel.Stage == "new" &&
              roleid.length == 0 &&
              this.globalModel.emaillist.length == 0
            ) {
              MessageBox.warning("Please select stages and emails");
            } else {
              // 			let a = this.globalModel.roleidnew
              // let b = a.split(",")
              // let c = b.map(x => parseInt(x));

              let output = {
                name: this.byId("name").getValue(),
                description: this.byId("desc").getValue(),
                created_by: this.globalModel.userinfoo,
                flag: 0,
                stage: this.globalModel.Stage,
                role_id: roleid,
                nodes: nodesall,
                lines: linesall,
                mail_flow: this.globalModel.emaillist,
              };

              //console.log(output);
              let that = this;
              jQuery.ajax({
                type: "POST",
                headers: {
                  auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
                },
                contentType: "application/json",
                url: that.URL + `/workflow_save`,
                dataType: "json",
                data: JSON.stringify(output),
                contentType: "application/json",
                success: function (data) {
                  console.log("data", data);
                  var oNextUIState = "OneColumn";
                  that.oRouter.navTo("Routeworkflow_builder", {
                    layout: oNextUIState,
                  });
                  MessageBox.success("Workflow created successfully");
                },
                error: function (e) {
                  console.log("error", e);
                },
              });
            }
          } else {
            MessageBox.warning("Please enter the Name and Description");
          }
        }
      },

      onPressCancel: function () {
        var oNextUIState = "OneColumn";
        this.oRouter.navTo("Routeworkflow_builder", { layout: oNextUIState });
      },

      handleChange: function (oEvent) {
        // Set up a global model and attach it to the view
        // this.globalModel = this.getOwnerComponent().getModel("globalModel");
        // var oModel = new JSONModel(this.globalModel);
        // oModel.setSizeLimit(500);
        // this.getView().setModel(oModel, "oModel");

        let selectedvalue = oEvent.getParameters().value;
        MessageBox.success(selectedvalue + " selected");
        this.globalModel.Stage = selectedvalue;
        console.log("this.globalModel.Stage", this.globalModel.Stage);
        var sNextLayout = "OneColumn";
        this.oRouter.navTo("list", { layout: sNextLayout, workflow: "null" });
      },

      handleItemPress: function (oEvent) {
        var oNextUIState = this.getOwnerComponent()
          .getHelper()
          .getNextUIState(2);
        // supplierPath = oEvent.getSource().getSelectedItem().getBindingContext("products").getPath(),
        // supplier = supplierPath.split("/").slice(-1).pop();

        this.oRouter.navTo("detailDetail", { layout: oNextUIState.layout });
      },
      // handleFullScreen: function () {
      // 	this.bFocusFullScreenButton = true;
      // 	var sNextLayout = this.oModel.getProperty("/actionButtonsInfo/midColumn/fullScreen");
      // 	this.oRouter.navTo("detail", {layout: sNextLayout, product: this._product});
      // },
      // handleExitFullScreen: function () {
      // 	this.bFocusFullScreenButton = true;
      // 	var sNextLayout = this.oModel.getProperty("/actionButtonsInfo/midColumn/exitFullScreen");
      // 	this.oRouter.navTo("detail", {layout: sNextLayout, product: this._product});
      // },
      handleClose: function () {
        // this._removeQuillJSContainer();
        var sNextLayout = "OneColumn";
        this.oRouter.navTo("list", { layout: sNextLayout, workflow: "null" });
      },

      // _removeQuillJSContainer: function () {
      //   const container = document.getElementById('editor');
      //   if (container && container.__quill) {
      //     // Clean up Quill instance
      //     container.__quill = null;
      //     container.remove();
      //   }
      // },


      // Open mail controller

      handleFullScreen: function () {
        this.bFocusFullScreenButton = true;
        var sNextLayout = this.oModel.getProperty(
          "/actionButtonsInfo/midColumn/fullScreen"
        );
        this.oRouter.navTo("page2", {
          layout: sNextLayout,
          product: this._product,
        });
      },
      handleExitFullScreen: function () {
        this.bFocusFullScreenButton = true;
        var sNextLayout = this.oModel.getProperty(
          "/actionButtonsInfo/midColumn/exitFullScreen"
        );
        this.oRouter.navTo("page2", {
          layout: sNextLayout,
          product: this._product,
        });
      },
      handleClosemail: function () {
        var sNextLayout = "TwoColumnsBeginExpanded";
        this.oRouter.navTo("detail1", {
          layout: sNextLayout,
          workflow: "null",
        });
      },

      onCloseAdd: function () {
        // Destroy the dialog fragment
        this.byId("AddMaillist").destroy();
        // Reset the popover dialog
        this.pErrorLogPopover = undefined;
      },
      onpressroleslist: function (oEvent) {
        // // Set up a global model and attach it to the view
        // this.globalModel = this.getOwnerComponent().getModel("globalModel");
        // var oModel = new JSONModel(this.globalModel);
        // oModel.setSizeLimit(500);
        // this.getView().setModel(oModel, "oModel");
        let table = this.byId("emailtrigger");
        let selectedItem = table.getSelectedItems();
        //let roleidnew=[];
        let roleid = [];
        for (let i = 0; i < selectedItem.length; i++) {
          const element = selectedItem[i].getCells()[2].getText();
          //	const roleid0 = selectedItem[i].getCells()[0].getText();
          roleid.push(element);
          //	roleidnew.push(roleid0);
        }
        let roleidString = roleid.join('", "');
        // console.log("mailid", roleid);
        //roleid = roleid.toString();
        //	console.log("roleid", roleidnew);
        // Convert string numbers to actual numbers
        //let roleidNumbers = roleidnew.map(Number);

        // Join the role IDs into a single string separated by commas
        //let roleidnumnew = roleidNumbers.join(',');
        // this.roleidnew = roleidnumnew;
        // this.globalModel.roleidnew = roleidnumnew;
        //console.log("this.globalModel.roleid", this.globalModel.roleid);
        if (roleid) {
          // console.log("roleid", roleid);
          this.roleid = roleid;
          this.roleidString = roleidString;
          // var RoleId = oEvent.getSource().getBindingContext("oModelGetRoles").getObject().ROLE_ID;
          var oNextUIState = "ThreeColumnsMidExpanded";
          this.oRouter.navTo("detail2", { layout: oNextUIState });
          //let roledata = {[roleid]}
          //console.log("roledata", roledata);
          BusyIndicator.show(0);
          let that = this;
          jQuery.ajax({
            type: "GET",
            headers: {
              auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
            },
            contentType: "application/json",
            url: that.URL + `/getUsersByGroup?group_name=["${roleidString}"]`,
            dataType: "json",
            // data: JSON.stringify(roledata),
            contentType: "application/json",
            success: function (data) {
              BusyIndicator.hide();

              let oModelGetmail = new JSONModel(data);
              that.getView().setModel(oModelGetmail, "oModelGetmail");
              //  console.log("oModelGetmail", oModelGetmail);
            },
            error: function (e) {
              BusyIndicator.hide();
              console.log("error", e);
            },
          });
        } else {
          roleid = "null";
          var oNextUIState = "ThreeColumnsMidExpanded";
          this.oRouter.navTo("detail2", { layout: oNextUIState });
          let data = [];
          let oModelGetmail = new JSONModel(data);
          this.getView().setModel(oModelGetmail, "oModelGetmail");
        }
      },

      onPressSaveRole: function () {
        let table = this.byId("emailtrigger");
        this.onMailBodyDataPost();
        let selectedItem = table.getSelectedItems();
        //let roleidnew=[];
        let roleidsave = [];
        for (let i = 0; i < selectedItem.length; i++) {
          const element = selectedItem[i].getCells()[2].getText();
          //	const roleid0 = selectedItem[i].getCells()[0].getText();
          roleidsave.push(element);
          //	roleidnew.push(roleid0);
        }
        let roleidString = roleidsave.join('", "');
        // console.log("mailid", roleidString);
        let that = this;
        let roleid = roleidString;
        //console.log("roleid", roleid);
        that.globalModel.roleidsave = roleid;
        // let roledata = {
        // 	"ROLE_ID": [roleid]
        // }

        BusyIndicator.show(0);
        jQuery.ajax({
          type: "GET",
          headers: {
            auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
          },
          contentType: "application/json",
          //url: that.URL + `/getMailFlow`,
          url: that.URL + `/getUsersByGroup?group_name=["${roleid}"]`,
          dataType: "json",
          //data: JSON.stringify(roledata),
          contentType: "application/json",
          success: function (data) {
            BusyIndicator.hide();
            //console.log("data", data);
            let output = data.groups.map((item) => {
              return { EMAIL: item.email };
            });
            let nameID = [];
            data.groups.map((item) => {
              let name = item.name;
              let emailid = item.email;
              //let role_id = item.ROLE_ID;
              nameID.push({
                name: name,
                mail: emailid,
                role_id: -1,
              });
            });

            //console.log("name", nameID);
            that.globalModel.emaillist = nameID;
            //console.log(output);

            jQuery.ajax({
              type: "POST",
              headers: {
                auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
              },
              contentType: "application/json",
              url: that.URL + `/postMail`,
              dataType: "json",
              data: JSON.stringify(output),
              contentType: "application/json",
              success: function (data) {
                //console.log("data", data);
                var sNextLayout = "OneColumn";
                that.oRouter.navTo("list", {
                  layout: sNextLayout,
                  workflow: "null",
                });
                MessageBox.success("Role Group has been assigned");
              },
              error: function (e) {
                console.log("error", e);
              },
            });
          },
          error: function (e) {
            BusyIndicator.hide();
            console.log("error", e);
          },
        });
      },

      onCloseRole: function () {
        // Destroy the dialog fragment
        this.byId("rolegroup").destroy();
        // Reset the popover dialog
        this.pErrorLogPopover = undefined;
      },

      onNewRole: function () {
        var oView = this.getView();
        var that = this;
        if (!that.pErrorLogPopover) {
          // Load the fragment for importing data
          that.pErrorLogPopover = Fragment.load({
            id: oView.getId(),
            name: "payoutdev.view.RoleGroup",
            controller: that,
          }).then(function (oDialog) {
            oView.addDependent(oDialog);
            return oDialog;
          });
        }
        // Open the dialog fragment
        that.pErrorLogPopover.then(function (oDialog) {
          oDialog.open();
        });
      },

      onPressNewMail: function () {
        var oView = this.getView();
        var that = this;
        if (!that.pErrorLogPopover) {
          // Load the fragment for importing data
          that.pErrorLogPopover = Fragment.load({
            id: oView.getId(),
            name: "payoutdev.view.AddMaillist",
            controller: that,
          }).then(function (oDialog) {
            oView.addDependent(oDialog);
            return oDialog;
          });
        }
        // Open the dialog fragment
        that.pErrorLogPopover.then(function (oDialog) {
          oDialog.open();
        });
      },
      onMailBodyDataPost: function () {
        let that = this;
          var data = {
            "name": that.byId("subject").getValue(),
            "wf_id": that.ID,
            "description": that.byId("myRTE").getValue(),
            "created_by": that.globalModel.userinfoo
        }
// console.log("data", data);
          // Make the AJAX POST request
          jQuery.ajax({
            type: "POST",
             url: that.URL + "/mb_create",
            headers: {
              auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
            },
            contentType: "application/json",
            data: JSON.stringify(data),
            success: function (response) {
              // MessageBox.success("mail body send successfully");
              console.log("Success:", response);
              that.onMailBodyLoad()
              // Handle the response here (e.g., display a success message)
            },
            error: function (error) {
              console.error("Error:", error);
              // Handle the error here (e.g., display an error message)
            }
          });
      },


      // 	onLoadRoleslist: function(){
      // 		// Set up a global model and attach it to the view
      // this.globalModel = this.getOwnerComponent().getModel("globalModel");
      // var oModel = new JSONModel(this.globalModel);
      // oModel.setSizeLimit(500);
      // this.getView().setModel(oModel, "oModel");
      // 			let that = this;
      // BusyIndicator.show(0);
      // jQuery.ajax({
      // 	type: "GET",
      // 	headers: {
      // 		auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
      // 	},
      // 	contentType: "application/json",
      // 	url: that.URL + "/getRoles",
      // 	dataType: "json",
      // 	success: function (data) {
      // 		console.log("data", data);
      // 		BusyIndicator.hide();
      // 		this.getroles = data.data;
      // 		//console.log("role", that.globalModel.role_id);
      // 		let roleids = that.globalModel.role_id;
      // 		// Compare roleids with data.data.ROLE_ID and add the 'selected' key
      // 		data.data.forEach(role => {
      // 			if (roleids.includes(role.ROLE_ID)) {
      // 				role.selected = true;
      // 			} else {
      // 				role.selected = false;
      // 			}
      // 		});
      // 		let oModelGetRoles = new JSONModel(data.data);
      // 		that.getView().setModel(oModelGetRoles, "oModelGetRoles");
      // 	},
      // 	error: function (e) {
      // 		BusyIndicator.hide();
      // 		console.log("error", e);
      // 	},
      // });
      // 	}
    });
  }
);
