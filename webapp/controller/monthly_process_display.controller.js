sap.ui.define(
  [
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/ui/core/BusyIndicator",
    "sap/m/MessageToast",
    "sap/m/MessageBox",
    "sap/ui/core/Fragment",
    "payoutdev/model/formatter",
    "sap/ui/model/Sorter"
  ],
  function (Controller, JSONModel, Filter, FilterOperator, BusyIndicator, MessageToast, MessageBox, Fragment, formatter, Sorter) {
    "use strict";

    return Controller.extend("payoutdev.controller.monthly_process_display", {
      formatter: formatter,
      /**
       * Initializes the controller.
       *
       * @function
       * @public
       */
      onInit: function () {
        this.oGlobalModelColAdj = this.getOwnerComponent().getModel("oGlobalModelColAdj");
        var that = this; // Store reference to the current context

        this.CurrentPage = 0;
        this.PageSize = 100; // Assuming each page contains 100 records
        this.getView().setModel(new JSONModel({currentRange: "Showing 1"}),"oView");
        // Retrieve the Owner Component and Router
        that.oOwnerComponent = that.getOwnerComponent();
        that.oRouter = sap.ui.core.UIComponent.getRouterFor(that).getRoute(
          "RouteMonthlyProcessDisplay"
        );

        // Attach a matched event handler to the router
        that.oRouter.attachMatched(that.onRouteMatched, that);

        // Retrieve the global model
        that.globalModel = that.getOwnerComponent().getModel("globalModel");

        // Create a new JSON model using the global model
        var oModel = new sap.ui.model.json.JSONModel(that.globalModel);

        // Set size limit for the model
        oModel.setSizeLimit(500);

        // Set the created model to the view with the name 'oModel'
        that.getView().setModel(oModel, "oModel");

        // Retrieve the URL property from the global model and assign it to 'URL' property of 'that' object
        that.URL = that.globalModel.URL;
        that.defaultTableWIdth();
        //  that.onLoadData();
        // that.onLoadprocessID();
        // Call the 'onMonthlyDisplay' function
        // that.onMonthlyDisplay();
        
      },

      defaultTableWIdth: function () {
        var defcolAdjWidthData = [
          {
            "PROCESS_ID": "97px",
            "DATE_RANGE": "139px",
            "MONTH_YEAR": "139px",
            "CREATED_DATE": "120px",
            "CREATED_BY": "120px",
            "PAYOUT_ID": "83px",
            "EXPENSE_VENTURE": "125px",
            "REVENUE_VENTURE": "125px",
            "COMPANY_CODE": "120px",
            "STATUS": "62px",
            "PAYOUT_TYPE": "97px",
            "BEGIN_DATE": "90px",
            "END_DATE": "90px",
            "PAYOUT_BEGINING_BALANCE": "181px",
            "ADJUSTMENT_BALANCE": "132px",
            "PENALTY_TOTAL": "146px",
            "EXPENSE_PENALTY": "76px",
            "REVENUE": "69px",
            "PAYOUT_CURRENT_BALANCE": "174px",
            "PARTNER_ID": "90px",
            "PARTNER_DESCRIPTION": "265px",
            "GROSS_PRE_PENALTY_SUB_TOTAL": "181px",
            "PENALTY_SUB_TOTAL": "146px",
            "PENALTY_TOTAL_2": "146px"
          }
        ]
 
        this.oGlobalModelColAdj.setProperty("/ColAdjPH", defcolAdjWidthData);
      },

      onLoadData: function () {
        let that = this;
        // Perform AJAX call to fetch monthly data
        jQuery.ajax({
          type: "GET",
          headers: {
            auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
          },
          async: false,
          contentType: "application/json",
          url: that.URL + "/processfilternew",
          dataType: "json",
          success: function (data) {
            // Create a JSON model with the retrieved monthly data
            // data.process.sort((a, b) => b.PROCESS_ID - a.PROCESS_ID);
            data.payout.sort((a, b) => b.PAYOUT_ID - a.PAYOUT_ID);
            data.comp_code.sort((a, b) => b.COMPANY_CODE - a.COMPANY_CODE);
            data.comp_code.filter(item => item.COMPANY_CODE !== null);
            data.process.map(element => {
              if (element.PROCESS_ID) {
                element.PROCESS_ID = element.PROCESS_ID.toString();
              }
            })
            var oModelLoadData = new JSONModel(data);
            oModelLoadData.setSizeLimit(9999999);
            that.getView().setModel(oModelLoadData, "oModelLoadData");

            //             // Rename 'revenue' to 'rev_venture'
            const renamedResponse = {
              ...data, // Spread the original object properties
              PAYOUT_ID: data.payout, // Add new property with the data from 'revenue'
            };
            delete renamedResponse.payout; // Remove the old 'revenue' property

            var oModelPayoutfilter = new JSONModel(renamedResponse);
            oModelPayoutfilter.setSizeLimit(9999999);
            that.getView().setModel(oModelPayoutfilter, "oModelPayoutfilter");
            // console.log("oModelPayoutfilter", oModelPayoutfilter);
            //  console.log("prioc", data.process.sort((a, b) => b.PROCESS_ID - a.PROCESS_ID));
          },
          error: function (e) {
            console.log("error", e);
          },
        });
      },

      /**
       * Handles the route matched event.
       *
       * @function
       * @private
       */
      onRouteMatched: function () {
        this.byId("processid").setValue(this.processoutputvalue);
        this.byId("payoutid").setValue("");
        this.byId("ccode").setSelectedKey("");
        this.byId("venture").setSelectedKey("");
        this.byId("payoutid").setValue(this.outputvalue);
        // Call the 'onMonthlyDisplay' function when the route is matched
        //   this.onMonthlyDisplay();
        // this.onLoadprocessID();
        this.onLoadData();
      },

      onPayoutList: function (oEvent) {
        var oView = this.getView();
        this._sInputId = oEvent.getSource().getId();

        // create value help dialog
        if (!this._pValueHelpDialog) {
          this._pValueHelpDialog = Fragment.load({
            id: oView.getId(),
            name: "payoutdev.view.payoutidlisthistory",
            controller: this
          }).then(function (oValueHelpDialog) {
            oView.addDependent(oValueHelpDialog);
            return oValueHelpDialog;
          });
        }

        // open value help dialog
        this._pValueHelpDialog.then(function (oValueHelpDialog) {
          oValueHelpDialog.open();
        });
      },

      onProcessList: function (oEvent) {
        var oView = this.getView();
        this._sInputId = oEvent.getSource().getId();

        // create value help dialog
        if (!this._pValueHelpDialogprocess) {
          this._pValueHelpDialogprocess = Fragment.load({
            id: oView.getId(),
            name: "payoutdev.view.processidlist",
            controller: this
          }).then(function (oValueHelpDialog) {
            oView.addDependent(oValueHelpDialog);
            return oValueHelpDialog;
          });
        }

        // open value help dialog
        this._pValueHelpDialogprocess.then(function (oValueHelpDialog) {
          oValueHelpDialog.open();
        });
      },

      // _handleValueHelpClose: function (oEvent) {
      //   var oSelectedItem = oEvent.getParameter("selectedItem");
      //   if (oSelectedItem) {
      //     var productInput = this.byId(this._sInputId);
      //     productInput.setValue(oSelectedItem.getTitle());
      //   }
      //   oEvent.getSource().getBinding("items").filter([]);
      // },

      _handleValueHelpClose: function (oEvent) {
        var oDialog = this.byId("processIdDialog");
        var oTable = this.byId("processIdTable");
        var aSelectedItems = oTable.getSelectedItems();

        if (aSelectedItems.length > 0) {
          var aSelectedProcessIds = aSelectedItems.map(function (oItem) {
            return oItem.getBindingContext("oModelPayoutfilter").getProperty("PROCESS_ID");
          });

          // Update the input field with concatenated values
          var sSelectedProcessIds = aSelectedProcessIds.join(", ");
          var productInput = this.byId(this._sInputId);
          if (productInput) {
            productInput.setValue(sSelectedProcessIds);
          }
        } else {
          // Optionally clear the input field if no selection was made
          var productInput = this.byId(this._sInputId);
          if (productInput) {
            productInput.setValue("");
          }
        }

        // Clear filters on the table for reuse
        var oBinding = oTable.getBinding("items");
        oBinding.filter([]);

        // Close the dialog
        oDialog.close();

      },

      _handleValueHelpSearchPayoutID: function (oEvent) {
        // var sValue = oEvent.getParameter("value");
        // var oFilter2 = new Filter("PAYOUT_ID", FilterOperator.Contains, sValue)
        // var oFilter1 = new Filter("PAYOUT_ID", FilterOperator.Contains, sValue);
        // var oFilter = new Filter({
        //     filters:[oFilter1, oFilter2]
        // });

        // oEvent.getSource().getBinding("items").filter(oFilter, true);

        var sValue = oEvent.getParameter("value");
        var oFilter = new Filter("PAYOUT_ID", FilterOperator.Contains, sValue);

        oEvent.getSource().getBinding("items").filter(oFilter, true);

      },

      _handleValueHelpSearchPayoutID: function (oEvent) {
        var sValue = oEvent.getParameter("newValue") || oEvent.getParameter("query");
        var oFilter = new sap.ui.model.Filter("PAYOUT_ID", sap.ui.model.FilterOperator.Contains, sValue);
        var oTable = this.byId("payoutIdTable");
        var oBinding = oTable.getBinding("items");
        oBinding.filter([oFilter]);

      },

      _handleValueHelpClosePayout: function (oEvent) {
        var oDialog = this.byId("payoutIdDialog");
        var oTable = this.byId("payoutIdTable");
        var aSelectedItems = oTable.getSelectedItems();

        if (aSelectedItems.length > 0) {
          var aSelectedPayoutIds = aSelectedItems.map(function (oItem) {
            return oItem.getBindingContext("oModelPayoutfilter").getProperty("PAYOUT_ID");
          });

          // Update the input field with concatenated values
          var sSelectedPayoutIds = aSelectedPayoutIds.join(", ");
          var productInput = this.byId(this._sInputId);
          if (productInput) {
            productInput.setValue(sSelectedPayoutIds);
          }
        } else {
          // Optionally clear the input field if no selection was made
          var productInput = this.byId(this._sInputId);
          if (productInput) {
            productInput.setValue("");
          }
        }

        // Clear filters on the table for reuse
        var oBinding = oTable.getBinding("items");
        oBinding.filter([]);

        // Close the dialog
        oDialog.close();

      },

      _handleValueHelpSearchProcessID: function (oEvent) {
        var sValue = oEvent.getParameter("value");

        // Ensure sValue is converted to a number if necessary
        var iValue = sValue.toString();

        var oFilter = new Filter("PROCESS_ID", FilterOperator.Contains, iValue);

        oEvent.getSource().getBinding("items").filter(oFilter, true);
      },

      _handleValueHelpSearchProcessID: function (oEvent) {
        var sValue = oEvent.getParameter("newValue") || oEvent.getParameter("query");
        var oFilter = new sap.ui.model.Filter("PROCESS_ID", sap.ui.model.FilterOperator.Contains, sValue);
        var oTable = this.byId("processIdTable");
        var oBinding = oTable.getBinding("items");
        oBinding.filter([oFilter]);
      },

      handleItemPress: function (oEvent) {
        var oContext = oEvent.getSource().getBindingContext("oModelMonthlyDisplay");

        // Get the path of the current context
        var sPath = oContext.getPath();

        // Retrieve the necessary data from the parent contexts
        var oModel = oContext.getModel();
        var PROCESS_ID = oModel.getProperty(sPath.split("/PAYOUT")[0] + "/PROCESS_ID");
        var month_year = oModel.getProperty(sPath.split("/PAYOUT")[0] + "/MONTH_YEAR");
        var MONTH_YEAR = month_year.split("/");
        MONTH_YEAR = MONTH_YEAR[1] + MONTH_YEAR[0]
        // Extract PAYOUT_ID from the parent PAYOUT object (remove /PAYOUT/0)
        var sParentPath = sPath.split('/PAYOUT/0')[0];
        // Remove the last /PAYOUT/0 segment from the path
        // var sParentPath = sPath.replace(/\/PAYOUT\/0$/, "");
        var PAYOUT_ID = oModel.getProperty(sParentPath + "/PAYOUT/0/PAYOUT_ID");

        this.sPartnerId = oModel.getProperty(sPath + "/PARTNER_ID");
        // if (this.sPartnerId == "CI") {
        //   this.sPartnerId = ""
        // }
        this.sPayoutId = PAYOUT_ID;
        this.processId = PROCESS_ID;
        this.monthyear = MONTH_YEAR;
        // Log or use the retrieved data as needed

        //  this.oRouter.navTo("historydetail", { layout: fioriLibrary.LayoutType.TwoColumnsBeginExpanded });

        // // Get the context of the clicked item
        // var oContext = oEvent
        //   .getSource()
        //   .getBindingContext("oModelMonthlyDisplay")
        //   .getModel()
        //   .getData().data;
        // // Extract variables
        // const processId = oContext[0].PROCESS_ID;
        // const payoutId = oContext[0].PAYOUT[0].PAYOUT_ID;
        // const partnerId = oContext[0].PAYOUT[0].PAYOUT[0].PARTNER_ID;
        // console.log("processId", processId);
        // console.log("payo", payoutId);
        // console.log("part", partnerId);

        // BusyIndicator.show(0);
        var that = this;
        jQuery.ajax({
          type: "GET",
          headers: {
            auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
          },
          contentType: "application/json",
          url:
            that.URL + `/getmonprowbsrecords?PROCESS_ID=${PROCESS_ID}&PAYOUT_ID=${PAYOUT_ID}&PARTNER_ID=${this.sPartnerId}&PAGE=${that.CurrentPage}&MONTH_YEAR=${MONTH_YEAR}`,
          // url: that.URL + "/getmonprowbsrecords?PAYOUT_ID=" + sPayoutId + "&PROVISION_GROUP_ID=" + sProvisionGroupId + "&PARTNER_ID=" + sPartnerId,
          // url: that.URL + "/getwbsrecords_re?PAYOUT_ID=0000455&PROVISION_GROUP_ID=1&PARTNER_ID=17&PAGE=0",
          dataType: "json",
          async: true,

          success: function (data) {
            BusyIndicator.hide();
            var oModelgetwbstotal_records = new JSONModel(data);
            that
              .getView()
              .setModel(oModelgetwbstotal_records, "oModelgetwbstotal_records");
            if (data.data.length < 100) {
              that.getView().byId("idBtnNextFetch").setEnabled(false);
            } else {
              that.getView().byId("idBtnNextFetch").setEnabled(true);
            }
            var oModelgetwbsrecords_re = new JSONModel(data.data);
            that
              .getView()
              .setModel(oModelgetwbsrecords_re, "oModelgetwbsrecords_re");
            var startRecord = that.CurrentPage + 1;
            var endRecord = that.CurrentPage + data.data.length;
            that.getView().getModel("oView").setProperty("/currentRange","Showing " + startRecord + " to " + endRecord);
            // that.oRouter.navTo("detail", { layout: fioriLibrary.LayoutType.TwoColumnsBeginExpanded });
            var sNextLayout = "TwoColumnsBeginExpanded";
            that.getOwnerComponent().getRouter().navTo("historydetail", { layout: sNextLayout });
            that.byId("process_id").setText(PROCESS_ID);
            that.byId("payout_id").setText(PAYOUT_ID);
            that.byId("partner").setText(that.sPartnerId);
            that.byId("month").setText(month_year);
          },
          error: function (e) {
            BusyIndicator.hide();
            console.log("error: " + e);
          },
        });
      },

      onNextPage: function () {
        this.CurrentPage += this.PageSize;
        this.fetchData();
        this.getView().byId("idBtnBackFetch").setEnabled(true);
      },

      onBackPage: function () {
        if (this.CurrentPage >= this.PageSize) {
          this.CurrentPage -= this.PageSize;
          this.fetchData();
        }
        if (this.CurrentPage < this.PageSize) {
          this.getView().byId("idBtnBackFetch").setEnabled(false);
        }
      },

      fetchData: function () {
        var that = this;

        BusyIndicator.show(0);

        jQuery.ajax({
          type: "GET",
          headers: {
            auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
          },
          contentType: "application/json",
          url:
            that.URL +
            `/getmonprowbsrecords?PROCESS_ID=${that.processId}&PAYOUT_ID=${that.sPayoutId}&PARTNER_ID=${that.sPartnerId}&PAGE=${that.CurrentPage}&MONTH_YEAR=${that.monthyear}`,
          dataType: "json",
          async: true,

          success: function (data) {
            BusyIndicator.hide();
            if (data.data.length < 100) {
              that.getView().byId("idBtnNextFetch").setEnabled(false);
            } else {
              that.getView().byId("idBtnNextFetch").setEnabled(true);
            }

            var oModelgetwbsrecords_re = new JSONModel(data.data);
            that
              .getView()
              .setModel(oModelgetwbsrecords_re, "oModelgetwbsrecords_re");
            var startRecord = that.CurrentPage + 1;
            var endRecord = that.CurrentPage + data.data.length;
            that
              .getView()
              .getModel("oView")
              .setProperty(
                "/currentRange",
                "Showing " + startRecord + " to " + endRecord
              );
          },
          error: function (e) {
            BusyIndicator.hide();
            console.log("error: " + e);
          },
        });
      },

      handleFullScreen: function () {
        var sNextLayout = "MidColumnFullScreen";
        this.getOwnerComponent()
          .getRouter()
          .navTo("historydetail", { layout: sNextLayout });
      },

      handleExitFullScreen: function () {
        var sNextLayout = "TwoColumnsBeginExpanded";
        this.getOwnerComponent()
          .getRouter()
          .navTo("historydetail", { layout: sNextLayout });
      },

      handleClose: function (sChannelId, sEventId) {
        var sNextLayout = "OneColumn";
        this.getOwnerComponent()
          .getRouter()
          .navTo("RouteMonthlyProcessDisplay", { layout: sNextLayout });
      },

      onLoadprocessID: function () {
        let that = this;
        let processId = that.globalModel.processId;
        // console.log("processId", processId);
        // Determine the URL based on whether processId is present
        if (!processId == "") {
          // that.selectedurl = that.URL + "/monprojoindisplaytreenew_re?PROCESS_ID=" + processId;

          // Display a busy indicator
          BusyIndicator.show(0);

          // Asynchronous function to fetch data
          setTimeout(function () {
            // Hide the busy indicator
            BusyIndicator.hide();

            // Perform AJAX call to fetch monthly data
            jQuery.ajax({
              type: "GET",
              headers: {
                auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
              },
              async: false,
              contentType: "application/json",
              url:
                that.URL +
                "/monprojoindisplaytreenew_re?A.PROCESS_ID=" +
                processId,
              dataType: "json",
              success: function (data) {
                data.data.forEach((element) => {
                  if (element.MONTH_YEAR) {
                    var date = element.MONTH_YEAR.toString();
                    var dataArray = date.split("-");
                    var format = dataArray[1] + "/" + dataArray[0]
                    element.MONTH_YEAR = format.toString();
                  }
                });
                //  var data = that.changeDateFormat(data);
                // Extract monthly data
                let monthlyData = data;

                // Create a JSON model with the retrieved monthly data
                var oModelMonthlyDisplay = new sap.ui.model.json.JSONModel(
                  data
                );
                oModelMonthlyDisplay.setSizeLimit(999999);

                // Set the model to the view with the name 'oModelMonthlyDisplay'
                that
                  .getView()
                  .setModel(oModelMonthlyDisplay, "oModelMonthlyDisplay");

                // Extract unique payout IDs from the monthly data

                let payoutids = [];
                monthlyData.data.map((element) => {
                  let payoutIds = element.PAYOUT.map((i) => i.PAYOUT_ID);
                  payoutids.push(payoutIds);
                });

                const nestedArrays = payoutids;
                const flattenedArray = nestedArrays.flatMap(
                  (subArray) => subArray
                );

                // Convert the array to a Set to remove duplicates
                const uniqueSet = new Set(flattenedArray);

                // Convert the Set back to an array
                const uniqueArray = Array.from(uniqueSet);

                // Sort the unique array if needed
                uniqueArray.sort((a, b) => b - a);

                var oModelMonthlyPayout = new JSONModel(uniqueArray);
                that.getView().setModel(oModelMonthlyPayout, "oModelMonthlyPayout");
                that.byId("processid").setValue(processId);
              },
              error: function (e) {
                console.log("error", e);
              },
            });
          });
        }
      },

      /**
       * Collapses all nodes in the tree table.
       *
       * @function
       * @private
       */
      onCollapseAll: function () {
        // Retrieve the tree table component by its ID
        var oTreeTable = this.byId("TreeTableBasic");

        // Collapse all nodes in the tree table
        oTreeTable.collapseAll();
      },

      /**
       * Expands the tree table to the first level.
       *
       * @function
       * @private
       */
      onExpandFirstLevel: function () {
        // Retrieve the tree table component by its ID
        var oTreeTable = this.byId("TreeTableBasic");

        // Expand the tree table to the first level
        oTreeTable.expandToLevel(3);
      },


      /**
       * Displays monthly data and related payout information.
       *
       * @function
       * @private
       */
      onMonthlyDisplay: function () {
        var that = this; // Store reference to the current context

        // Retrieve the global model
        that.globalModel = that.getOwnerComponent().getModel("globalModel");

        // Create a new JSON model with the global model
        var oModel = new sap.ui.model.json.JSONModel(that.globalModel);

        // Set the model to the view with the name 'oModel'
        that.getView().setModel(oModel, "oModel");

        // Retrieve the processId from the global model
        let processId = that.globalModel.processId;

        // Determine the URL based on whether processId is present
        if (!processId == "") {
          that.selectedurl =
            that.URL + "/monprojoindisplaytreenew_re?A.PROCESS_ID=" + processId;
        } else {
          that.selectedurl = that.URL + "/monprojoindisplaytreenew_re";
        }

        // Display a busy indicator
        BusyIndicator.show(0);

        // Asynchronous function to fetch data
        setTimeout(function () {
          // Hide the busy indicator
          BusyIndicator.hide();

          // Perform AJAX call to fetch monthly data
          jQuery.ajax({
            type: "GET",
            headers: {
              auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
            },
            async: false,
            contentType: "application/json",
            url: that.selectedurl,
            dataType: "json",
            success: function (data) {
              data.data.forEach((element) => {
                if (element.CREATED_DATE) {
                  var date = element.CREATED_DATE.toString();
                  var dataArray = date.split(" ");
                  var format = dataArray[0];
                  let dateformat = format.split("-");
                  let createdat =
                    dateformat[1] + "-" + dateformat[2] + "-" + dateformat[0];
                  element.CREATED_DATE_FORMAT = createdat.toString();
                } else {
                  element.CREATED_DATE_FORMAT = "";
                }
              });

              //  var data = that.changeDateFormat(data);
              // Extract monthly data
              let monthlyData = data;

              // Create a JSON model with the retrieved monthly data
              var oModelMonthlyDisplay = new sap.ui.model.json.JSONModel(data);
              oModelMonthlyDisplay.setSizeLimit(5000000);

              // Set the model to the view with the name 'oModelMonthlyDisplay'
              that
                .getView()
                .setModel(oModelMonthlyDisplay, "oModelMonthlyDisplay");

              // Extract unique payout IDs from the monthly data

              let payoutids = [];
              monthlyData.data.map((element) => {
                let payoutIds = element.PAYOUT.map((i) => i.PAYOUT_ID);
                payoutids.push(payoutIds);
              });

              const nestedArrays = payoutids;
              const flattenedArray = nestedArrays.flatMap(
                (subArray) => subArray
              );

              // Convert the array to a Set to remove duplicates
              const uniqueSet = new Set(flattenedArray);

              // Convert the Set back to an array
              const uniqueArray = Array.from(uniqueSet);

              // Sort the unique array if needed
              uniqueArray.sort((a, b) => b - a);

              var oModelMonthlyPayout = new JSONModel(uniqueArray);
              that
                .getView()
                .setModel(oModelMonthlyPayout, "oModelMonthlyPayout");
            },
          });
        });
      },

      /**
       * Handles the change event of the process ID input field.
       *
       * @function
       * @private
       * @param {sap.ui.base.Event} oEvent - The event object
       */
      onChangeProcessID: function (oEvent) {
        var that = this; // Store reference to the current context

        var oDialog = this.byId("processIdDialog");
        var oTable = this.byId("processIdTable");
        var aSelectedItems = oTable.getSelectedItems();

        if (aSelectedItems.length > 0) {
          var aSelectedProcessIds = aSelectedItems.map(function (oItem) {
            return oItem.getBindingContext("oModelPayoutfilter").getProperty("PROCESS_ID");
          });

          // Update the input field or perform other actions
          this.processoutputvalue = aSelectedProcessIds.join(", ");
          var productInput = this.byId(this._sInputId);
          if (productInput) {
            productInput.setValue(this.processoutputvalue);
          }
        } else {
          this.processoutputvalue = "";
        }

        var processArray = this.processoutputvalue.split(', ');

        // If you already have an existing array and want to push into it
        var processids = []; // Replace with your existing array
        processids.push(...processArray);

        // Retrieve the process ID from the event parameters
        // let processid = oEvent.getParameters().selectedItems;
        // let processids = [];
        // for (let i = 0; i < processid.length; i++) {
        //   const process = processid[i].getTitle();
        //   processids.push(process);
        // }

        // this.processoutputvalue = processids.toString().split(',').join(', ');
        // console.log("payoutidss", outputvalue);
        this.byId("processid").setValue(this.processoutputvalue);
        BusyIndicator.show(0);
        // Perform AJAX call to fetch data based on the selected process ID
        jQuery.ajax({
          type: "GET",
          headers: {
            auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
          },
          contentType: "application/json",
          url: that.URL + `/monprojoindisplaytreenew_re?A.PROCESS_ID=${processids}`,
          dataType: "json",
          async: false,
          success: function (data) {
            BusyIndicator.hide();
            
            data.data.forEach((element) => {
              // Process PAYOUT array
              if (element.MONTH_YEAR) {
                let date = element.MONTH_YEAR;
                let datearray = date.split("-");
                element.MONTH_YEAR = datearray[1] + "/" + datearray[0]
              }
            });

            // Sort by PROCESS_ID in descending order, then by MONTH_YEAR
data.data.sort((a, b) => {
  if (a.CREATED_DATE > b.CREATED_DATE) return -1;
  if (a.CREATED_DATE < b.CREATED_DATE) return 1;
  if (a.MONTH_YEAR > b.MONTH_YEAR) return -1;
  if (a.MONTH_YEAR < b.MONTH_YEAR) return 1;
  return 0;
});

            // Create JSON model for monthly display
            const oModelMonthlyDisplay = new JSONModel(data);
            oModelMonthlyDisplay.setSizeLimit(500);
            that.getView().setModel(oModelMonthlyDisplay, "oModelMonthlyDisplay");
            
            that.calColLength(data);
            // Reset fields
            that.byId("payoutid").setValue();
            that.byId("ccode").setSelectedKey();
            that.byId("venture").setSelectedKey();
            oDialog.close();

            var oModel = that.getView().getModel("oModelMonthlyDisplay");
            that.aOriginalData = oModel.getProperty("/data");
          },
          error: function (e) {
            BusyIndicator.hide(e);
            console.log("error", e);
          },
        });
      },

      changeDateFormat: function (data) {
        return {
          ...data,
          data: data.data.map((payoutData) => ({
            ...payoutData,
            PAYOUT: payoutData.PAYOUT.map((payout) => ({
              ...payout,
              PAYOUT: payout.PAYOUT.map((payoutDetail) => ({
                ...payoutDetail,
                PAYOUT: payoutDetail.PAYOUT.map((detail) => ({
                  ...detail,
                  DOCUMENT_POSTING_DATE: `${detail.DOCUMENT_POSTING_DATE.substring(
                    4,
                    6
                  )}-${detail.DOCUMENT_POSTING_DATE.substring(
                    6
                  )}-${detail.DOCUMENT_POSTING_DATE.substring(0, 4)}`,
                })),
              })),
            })),
          })),
        };
      },

      onChangePayoutID: function (oEvent) {
        var oDialog = this.byId("payoutIdDialog");
        var oTable = this.byId("payoutIdTable");
        var aSelectedItems = oTable.getSelectedItems();

        if (aSelectedItems.length > 0) {
          var aSelectedPayoutIds = aSelectedItems.map(function (oItem) {
            return oItem.getBindingContext("oModelPayoutfilter").getProperty("PAYOUT_ID");
          });

          // Update the input field or perform other actions
          this.outputvalue = aSelectedPayoutIds.join(", ");
          var productInput = this.byId(this._sInputId);
          if (productInput) {
            productInput.setValue(this.outputvalue);
          }
        } else {
          this.outputvalue = "";
        }

        var payoutArray = this.outputvalue.split(', ');

        // If you already have an existing array and want to push into it
        var payoutId = []; // Replace with your existing array
        payoutId.push(...payoutArray);

        // Retrieve the process ID from the event parameters
        // let payoutIds = oEvent.getParameters().selectedItems;
        // let payoutId = [];
        // for (let i = 0; i < payoutIds.length; i++) {
        //   const process = payoutIds[i].getTitle();
        //   payoutId.push(process);
        // }
        // this.outputvalue = payoutId.toString().split(',').join(', ');
        // console.log("payoutidss", outputvalue);
        this.byId("payoutid").setValue(this.outputvalue);
        BusyIndicator.show(0);
        var that = this;
        jQuery.ajax({
          type: "GET",
          headers: {
            auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
          },
          contentType: "application/json",
          url: that.URL + "/monprojoindisplaytreenew_re?A.PAYOUT_ID=" + payoutId,
          dataType: "json",
          success: function (data) {
            BusyIndicator.hide();
            data.data.forEach((element) => {
              // Process PAYOUT array
              if (element.MONTH_YEAR) {
                let date = element.MONTH_YEAR;
                let datearray = date.split("-");
                element.MONTH_YEAR = datearray[1] + "/" + datearray[0]
              }
            });
 // Sort by PROCESS_ID in descending order, then by MONTH_YEAR
 data.data.sort((a, b) => {
  if (a.CREATED_DATE > b.CREATED_DATE) return -1;
  if (a.CREATED_DATE < b.CREATED_DATE) return 1;
  if (a.MONTH_YEAR > b.MONTH_YEAR) return -1;
  if (a.MONTH_YEAR < b.MONTH_YEAR) return 1;
  return 0;
});
            // Create JSON model for monthly display
            const oModelMonthlyDisplay = new JSONModel(data);
            oModelMonthlyDisplay.setSizeLimit(500);
            that.getView().setModel(oModelMonthlyDisplay, "oModelMonthlyDisplay");

            that.calColLength(data);

            // Reset fields
            that.byId("processid").setValue();
            that.byId("ccode").setSelectedKey();
            that.byId("venture").setSelectedKey();
            oDialog.close();

            var oModel = that.getView().getModel("oModelMonthlyDisplay");
            that.aOriginalData = oModel.getProperty("/data");
          },
          error: function (e) {
            BusyIndicator.hide();
            console.log("error", e);
          },
        });
      },

      calColLength: function (data) {
        function calculateFieldWidths(data, fieldWidths = {}, headers = {}) {
          data.forEach(item => {
            Object.keys(item).forEach(key => {
              if (Array.isArray(item[key])) {
                // Recursive call for nested arrays
                calculateFieldWidths(item[key], fieldWidths, headers);
              } else if (typeof item[key] === "string" || typeof item[key] === "number") {
                const valueLength = item[key].toString().length;
                fieldWidths[key] = Math.max(fieldWidths[key] || 0, valueLength);
              }
            });
          });
          return fieldWidths;
        }

        // Calculate the maximum content length for each column
        const fieldWidths = calculateFieldWidths(data.data);

        // Get header text lengths and compare them with fieldWidths
        const columnHeaders = this.getView().byId("TreeTableBasic").getColumns();
        const headerLengths = {};

        columnHeaders.forEach(column => {
          const headerText = column.getLabel().getText();
          const key = column.getSortProperty();
          if (key) {
            headerLengths[key] = headerText.length;
          }
        });

        // Determine the maximum length between header and content
        const columnWidths = {};
        const padding = 20; // Additional padding for better spacing
        const charWidth = 7; // Average width of a character in pixels for the font used

        Object.keys(fieldWidths).forEach(key => {
          const maxLength = Math.max(fieldWidths[key] || 0, headerLengths[key] || 0);
          columnWidths[key] = (maxLength * charWidth + padding) + "px";
        });

        const colAdjWidthData = [columnWidths];

        this.oGlobalModelColAdj.setProperty("/ColAdjPH", colAdjWidthData);

      },


      onChangeCompanyCode: function (oEvent) {
        let company = oEvent.getParameters().value;
        BusyIndicator.show(0);
        var that = this;
        jQuery.ajax({
          type: "GET",
          headers: {
            auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
          },
          contentType: "application/json",
          url: that.URL + `/monprojoindisplaytreenew_re?COMPANY_CODE=${company}`,
          dataType: "json",
          success: function (data) {
            BusyIndicator.hide();
          that.byId("venture").setValueState("None")
          that.byId("venture").setValueStateText("")
            data.data.forEach((element) => {
              // Process PAYOUT array
              if (element.MONTH_YEAR) {
                let date = element.MONTH_YEAR;
                let datearray = date.split("-");
                element.MONTH_YEAR = datearray[1] + "/" + datearray[0]
              }
            });
 // Sort by PROCESS_ID in descending order, then by MONTH_YEAR
 data.data.sort((a, b) => {
  if (a.CREATED_DATE > b.CREATED_DATE) return -1;
  if (a.CREATED_DATE < b.CREATED_DATE) return 1;
  if (a.MONTH_YEAR > b.MONTH_YEAR) return -1;
  if (a.MONTH_YEAR < b.MONTH_YEAR) return 1;
  return 0;
});
            // Create JSON model for monthly display
            const oModelMonthlyDisplay = new JSONModel(data);
            oModelMonthlyDisplay.setSizeLimit(500);
            that.getView().setModel(oModelMonthlyDisplay, "oModelMonthlyDisplay");

            jQuery.ajax({
              type: "GET",
              headers: {
                auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
              },
              contentType: "application/json",
              url: that.URL + `/processhistoryventurefilter?comp_code=${company}`,
              dataType: "json",
              success: function (data) {

                // Create JSON model for monthly display
                const oModelLoadVenture = new JSONModel(data);
                oModelLoadVenture.setSizeLimit(500);
                that.getView().setModel(oModelLoadVenture, "oModelLoadVenture");
    
            
              },
              error: function (e) {
                console.log("error", e);
              },
            });

            // Reset fields
            that.byId("payoutid").setValue();
            that.byId("processid").setValue();
            that.byId("venture").setSelectedKey();

            var oModel = that.getView().getModel("oModelMonthlyDisplay");
            that.aOriginalData = oModel.getProperty("/data");
          },
          error: function (e) {
            BusyIndicator.hide();
            console.log("error", e);
          },
        });
      },

      onChangeJVenture: function (oEvent) {
        let venture = oEvent.getParameters().value;
        BusyIndicator.show(0);
        var that = this;
        jQuery.ajax({
          type: "GET",
          headers: {
            auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
          },
          contentType: "application/json",
          url:
            that.URL + `/monprojoindisplaytreenew_re?EXPENSE_VENTURE=${venture}`,
          dataType: "json",
          success: function (data) {
            BusyIndicator.hide(); 

            data.data.forEach((element) => {
              // Process PAYOUT array
              if (element.MONTH_YEAR) {
                let date = element.MONTH_YEAR;
                let datearray = date.split("-");
                element.MONTH_YEAR = datearray[1] + "/" + datearray[0]
              }
            });
 // Sort by PROCESS_ID in descending order, then by MONTH_YEAR
 data.data.sort((a, b) => {
  if (a.CREATED_DATE > b.CREATED_DATE) return -1;
  if (a.CREATED_DATE < b.CREATED_DATE) return 1;
  if (a.MONTH_YEAR > b.MONTH_YEAR) return -1;
  if (a.MONTH_YEAR < b.MONTH_YEAR) return 1;
  return 0;
});
            // Create JSON model for monthly display
            const oModelMonthlyDisplay = new JSONModel(data);
            oModelMonthlyDisplay.setSizeLimit(500);
            that.getView().setModel(oModelMonthlyDisplay, "oModelMonthlyDisplay");

            // Reset fields
            that.byId("payoutid").setValue();
            // that.byId("ccode").setSelectedKey();
            that.byId("processid").setValue();

            var oModel = that.getView().getModel("oModelMonthlyDisplay");
            that.aOriginalData = oModel.getProperty("/data");
          },
          error: function (e) {
            BusyIndicator.hide();
            console.log("error", e);
          },
        });
      },

      /**
       * Resets filters applied to the tree table and updates the displayed data.
       *
       * @function
       * @private
       */
      onResetfilter: function () {
        let data = [];
        var oModelMonthlyDisplay = new JSONModel(data);
        this.getView().setModel(oModelMonthlyDisplay, "oModelMonthlyDisplay");
        // Create JSON model for monthly display
        const oModelLoadVenture = new JSONModel(data);
        this.getView().setModel(oModelLoadVenture, "oModelLoadVenture");

        // Clear the selected process ID
        this.byId("processid").setValue("");
        this.byId("payoutid").setValue("");
        this.byId("ccode").setSelectedKey("");
        this.byId("venture").setSelectedKey("");
        this.byId("venture").setValueState("Error")
        this.byId("venture").setValueStateText("Please select the Company Code")
        this.onLoadData();
        // Display a toast message indicating that filters have been reset
        sap.m.MessageToast.show("Filters Cleared");
      },

      /**
       * Exports the monthly process data to an Excel file.
       * If no rows are selected, exports all data; otherwise, exports selected rows.
       *
       * @function
       * @private
       */

      onExport: function () {
        // Expand the tree table to ensure all data is visible
        var oTreeTable = this.byId("TreeTableBasic");
        oTreeTable.expandToLevel(3);

        var oBinding = oTreeTable.getBinding();

        // Extract all data from the binding
        var aData = oBinding.getContexts().map(function (oContext) {
          return oContext.getObject();
        });

        // Map and prepare data for export
        var newData = aData.map((r) => ({
          Process_ID: r.PROCESS_ID,
          Accounting_Month: r.MONTH_YEAR,
          Payout_ID: r.PAYOUT_ID,
          Company_Code: r.COMPANY_CODE,
          Expense_Venture: r.EXPENSE_VENTURE,
          Revenue_Venture: r.REVENUE_VENTURE,
          Payout_Begining_Balance: r.PAYOUT_BEGINING_BALANCE,
          Adjusted_Balance: r.ADJUSTMENT_BALANCE,
          Total_: r.PENALTY_TOTAL,
          Revenue: r.REVENUE,
          Payout_Current_Balance: r.PAYOUT_CURRENT_BALANCE,
          Status: r.STATUS,
          Payout_Type: r.PAYOUT_TYPE,
          Begin_Date: r.BEGIN_DATE,
          End_Date: r.END_DATE,
          Partner_Name: r.PARTNER_ID,
          Partner_Description: r.PARTNER_DESCRIPTION,
          Gross_Pre_Penalty_Total: r.GROSS_PRE_PENALTY_SUB_TOTAL,
          Total: r.PENALTY_TOTAL_2,
        }));

        // Create a JSON model with the retrieved data
        var aDataModel = new sap.ui.model.json.JSONModel(newData);
        this.getView().setModel(aDataModel, "myData");

        // Get the data from the model
        var myDataModel = this.getView().getModel("myData");
        var myResultsArray = myDataModel.getProperty("/");

        // Prompt user to confirm download
        sap.m.MessageBox.show(
          "Do you want to download the data?",
          sap.m.MessageBox.Icon.QUESTION,
          "Confirmation",
          [sap.m.MessageBox.Action.YES, sap.m.MessageBox.Action.NO],
          function (oAction) {
            if (oAction === sap.m.MessageBox.Action.YES) {
              var workBook = XLSX.utils.book_new();
              var workSheet = XLSX.utils.json_to_sheet(myResultsArray);

              // Function to parse date string to Excel serial date format
              function parseDateString(dateString) {
                var parts = dateString.split("-");
                if (parts.length === 3) {
                  var day = parseInt(parts[0], 10);
                  var month = parseInt(parts[1], 10) - 1;
                  var year = parseInt(parts[2], 10);
                  return new Date(year, month, day);
                }
                return null;
              }

              // Get column headers from TreeTable
              var aColumns = oTreeTable.getColumns().map(function (oColumn) {
                return oColumn.getLabel().getText();
              });

              // Iterate through each cell in worksheet and apply formatting
              var range = XLSX.utils.decode_range(workSheet["!ref"]);
              for (var rowNum = range.s.r; rowNum <= range.e.r; rowNum++) {
                for (var colNum = range.s.c; colNum <= range.e.c; colNum++) {
                  var cellAddress = XLSX.utils.encode_cell({
                    r: rowNum,
                    c: colNum,
                  });
                  var cell = workSheet[cellAddress];

                  if (cell && cell.v) {
                    var columnHeader = aColumns[colNum];

                    if (columnHeader === "Process_ID") {
                      cell.t = "s"; // Text type for Process_ID column
                      workSheet[cellAddress].z = "@";
                    } else if (
                      columnHeader === "Begin_Date" ||
                      columnHeader === "End_Date" ||
                      columnHeader === "Document_Posting_Date"
                    ) {
                      var parsedDate = parseDateString(cell.v);
                      if (parsedDate) {
                        cell.t = "d"; // Numeric type for dates
                        // cell.v =
                        //   (parsedDate.getTime() -
                        //     parsedDate.getTimezoneOffset() * 60000) /
                        //     86400000 +
                        //   25569; // Convert to Excel serial date
                        // workSheet[cellAddress].z = "dd-mm-yyyy"; // Date format
                      } else {
                        cell.t = "d"; // Text type if date parsing fails
                        workSheet[cellAddress].z = "@";
                      }
                    } else if (
                      typeof cell.v === "string" &&
                      /\$\d+(?:,\d{3})*(?:\.\d{1,2})?/.test(cell.v)
                    ) {
                      cell.t = "n"; // Numeric type for positive currency
                      cell.v = parseFloat(cell.v.replace(/[^\d.-]/g, ""));
                      workSheet[cellAddress].z = '"$"#,##0.00'; // Currency format with dollar sign
                    } else if (typeof cell.v === "string") {
                      var parsedDate = parseDateString(cell.v);
                      if (parsedDate) {
                        cell.t = "d"; // Numeric type if date parsing succeeds
                        // cell.v = (parsedDate.getTime() - parsedDate.getTimezoneOffset() * 60000) / 86400000 + 25569; // Convert to Excel serial date
                        // workSheet[cellAddress].z = "dd-mm-yyyy"; // Date format
                      } else {
                        cell.t = "s"; // Text type if not a recognized format
                        workSheet[cellAddress].z = "@";
                      }
                    } else {
                      cell.t = "s"; // Default to text type if no other match
                      workSheet[cellAddress].z = "@";
                    }
                  }
                }
              }

              // Append worksheet to workbook
              XLSX.utils.book_append_sheet(
                workBook,
                workSheet,
                "Monthly Process"
              );

              // Set column width for all columns in the worksheet
              workSheet["!cols"] = [];
              for (var i = 0; i < aColumns.length; i++) {
                workSheet["!cols"].push({ wch: 30 });
              }

              // Add an empty array to the end to maintain the data format
              XLSX.utils.sheet_add_aoa(workSheet, [[]], { origin: -1 });

              var sFilename = "Monthly Process.xlsx";
              XLSX.writeFile(workBook, sFilename);
            }
          }
        );
        // Collapse the tree table after export
        oTreeTable.collapseAll();
        return;
      },

      onExportLineItems: function () {
        // Expand the tree table to ensure all data is visible
        var oTreeTable = this.byId("lineitemstable");
        // oTreeTable.expandToLevel(3);

        var aColumns = oTreeTable.getColumns();

        var oBinding = oTreeTable.getBinding();

        // Extract all data from the binding
        var aData = oBinding.getContexts().map(function (oContext) {
          return oContext.getObject();
        });

        let newData = [];
        aData.forEach((r) => {
          let rowDataJson = {
            // Process_ID: r.PROCESS_ID,
            // Accounting_Month: r.MONTH_YEAR,
            // Payout_ID: r.PAYOUT_ID,
            // Company_Code: r.COMPANY_CODE,
            // Expense_Venture: r.EXPENSE_VENTURE,
            // Revenue_Venture: r.REVENUE_VENTURE,
            // Payout_Begining_Balance: r.PAYOUT_BEGINING_BALANCE,
            // Adjusted_Balance: r.ADJUSTMENT_BALANCE,
            // Total_: r.PENALTY_TOTAL,
            // Revenue: r.REVENUE,
            // Payout_Current_Balance: r.PAYOUT_CURRENT_BALANCE,
            // Status: r.STATUS,
            // Payout_Type: r.PAYOUT_TYPE,
            // Begin_Date: r.BEGIN_DATE,
            // End_Date: r.END_DATE,
            // Partner_Name: r.PARTNER_ID,
            // Partner_Description: r.PARTNER_DESCRIPTION,
            // Gross_Pre_Penalty_Total: r.GROSS_PRE_PENALTY_SUB_TOTAL,
            // Total: r.PENALTY_TOTAL_2,
            Cost_Center: r.COST_CENTER,
            Provision_Type: r.PROVISION_TYPE,
            WBS: r.WBS,
            WBS_Description: r.WBS_DESCRIPTION,
            GL_Account: r.GL_ACCOUNT,
            Amount: r.AMOUNT,
            Equity_Group_ID: r.EQUITY_GROUP_ID,
            EQShare: r.EQSHARE,
            Interest_Type: r.INTEREST_TYPE,
            CI_Partner_Share: r.VALUE,
            Penalty_Percentage: r.PENALTY_PERCENTAGE,
            Owner_Total: r.Calculation,
            Document_Posting_Date: r.DOCUMENT_POSTING_DATE,
          };
          newData.push(rowDataJson);
        });

        // Create a JSON model with the retrieved data
        var aDataModel = new sap.ui.model.json.JSONModel(newData);
        this.getView().setModel(aDataModel, "myData");

        // Get the data from the model
        var myDataModel = this.getView().getModel("myData");
        var myResultsArray = myDataModel.getProperty("/");

        // Prompt user to confirm download
        sap.m.MessageBox.show(
          "Do you want to download the data?",
          sap.m.MessageBox.Icon.QUESTION,
          "Confirmation",
          [sap.m.MessageBox.Action.YES, sap.m.MessageBox.Action.NO],
          function (oAction) {
            if (oAction === sap.m.MessageBox.Action.YES) {
              var workBook = XLSX.utils.book_new();
              var workSheet = XLSX.utils.json_to_sheet(myResultsArray);

              // Function to parse date string to Excel serial date format
              function parseDateString(dateString) {
                var parts = dateString.split("-");
                if (parts.length === 3) {
                  var day = parseInt(parts[0], 10);
                  var month = parseInt(parts[1], 10) - 1;
                  var year = parseInt(parts[2], 10);
                  return new Date(year, month, day);
                }
                return null;
              }

              // Get column headers from TreeTable
              var aColumns = oTreeTable.getColumns().map(function (oColumn) {
                return oColumn.getLabel().getText();
              });

              // Iterate through each cell in worksheet and apply formatting
              var range = XLSX.utils.decode_range(workSheet["!ref"]);
              for (var rowNum = range.s.r; rowNum <= range.e.r; rowNum++) {
                for (var colNum = range.s.c; colNum <= range.e.c; colNum++) {
                  var cellAddress = XLSX.utils.encode_cell({
                    r: rowNum,
                    c: colNum,
                  });
                  var cell = workSheet[cellAddress];

                  if (cell && cell.v) {
                    var columnHeader = aColumns[colNum];

                    if (columnHeader === "Process_ID") {
                      cell.t = "s"; // Text type for Process_ID column
                      workSheet[cellAddress].z = "@";
                    } else if (
                      columnHeader === "Begin_Date" ||
                      columnHeader === "End_Date" ||
                      columnHeader === "Document_Posting_Date"
                    ) {
                      var parsedDate = parseDateString(cell.v);
                      if (parsedDate) {
                        cell.t = "n"; // Numeric type for dates
                        cell.v =
                          (parsedDate.getTime() -
                            parsedDate.getTimezoneOffset() * 60000) /
                          86400000 +
                          25569; // Convert to Excel serial date
                        workSheet[cellAddress].z = "dd-mm-yyyy"; // Date format
                      } else {
                        cell.t = "s"; // Text type if date parsing fails
                        workSheet[cellAddress].z = "@";
                      }
                    } else if (
                      typeof cell.v === "string" &&
                      /\$\d+(?:,\d{3})*(?:\.\d{1,2})?/.test(cell.v)
                    ) {
                      cell.t = "n"; // Numeric type for positive currency
                      cell.v = parseFloat(cell.v.replace(/[^\d.-]/g, ""));
                      workSheet[cellAddress].z = '"$"#,##0.00'; // Currency format with dollar sign
                    } else if (typeof cell.v === "string") {
                      var parsedDate = parseDateString(cell.v);
                      if (parsedDate) {
                        cell.t = "n"; // Numeric type if date parsing succeeds
                        cell.v =
                          (parsedDate.getTime() -
                            parsedDate.getTimezoneOffset() * 60000) /
                          86400000 +
                          25569; // Convert to Excel serial date
                        workSheet[cellAddress].z = "dd-mm-yyyy"; // Date format
                      } else {
                        cell.t = "s"; // Text type if not a recognized format
                        workSheet[cellAddress].z = "@";
                      }
                    } else {
                      cell.t = "s"; // Default to text type if no other match
                      workSheet[cellAddress].z = "@";
                    }
                  }
                }
              }

              // Append worksheet to workbook
              XLSX.utils.book_append_sheet(workBook, workSheet, "Expense data");

              // Set column width for all columns in the worksheet
              workSheet["!cols"] = [];
              for (var i = 0; i < aColumns.length; i++) {
                workSheet["!cols"].push({ wch: 30 });
              }

              // Add an empty array to the end to maintain the data format
              XLSX.utils.sheet_add_aoa(workSheet, [[]], { origin: -1 });

              var sFilename = "Monthly Process Expense data.xlsx";
              XLSX.writeFile(workBook, sFilename);
            }
          }
        );
        // Collapse the tree table after export
        oTreeTable.collapseAll();
        return;
      },

      onSortAndFilter: function () {
        // Get the data from the model oModelnonopDisplay
        var oModel = this.getView().getModel("oModelMonthlyDisplay");
        var aData = oModel.getProperty("/");
        console.log("aData", aData);
        
        // Sorting logic
        aData.data.sort((a, b) => new Date(b.MONTH_YEAR) - new Date(a.MONTH_YEAR));
      // Create JSON model for monthly display
      const oModelMonthlyDisplay = new JSONModel(aData);
      oModelMonthlyDisplay.setSizeLimit(500);
      this.getView().setModel(oModelMonthlyDisplay, "oModelMonthlyDisplay");
 console.log("oModelMonthlyDisplay", oModelMonthlyDisplay);
 
    },

    onSortAscending: function () {
      // Get the model and data
      var oModel = this.getView().getModel("oModelMonthlyDisplay");
      var aData = oModel.getProperty("/data");

      // Sort the data by year and then by month (both ascending)
      aData.sort(function (a, b) {
        var yearA = parseInt(a.MONTH_YEAR.split("/")[1]);
        var yearB = parseInt(b.MONTH_YEAR.split("/")[1]);
        var monthA = parseInt(a.MONTH_YEAR.split("/")[0]);
        var monthB = parseInt(b.MONTH_YEAR.split("/")[0]);

        // First sort by year, then by month if years are the same
        if (yearA === yearB) {
          return monthA - monthB;  // Ascending order for months if years are the same
        }
        return yearA - yearB; // Ascending order for years
      });

      // Update the model with sorted data
      oModel.setProperty("/data", aData);
    },

    onSortDescending: function () {
      // Get the model and data
      var oModel = this.getView().getModel("oModelMonthlyDisplay");
      var aData = oModel.getProperty("/data");

      // Sort the data by year and then by month (both descending)
      aData.sort(function (a, b) {
        var yearA = parseInt(a.MONTH_YEAR.split("/")[1]);
        var yearB = parseInt(b.MONTH_YEAR.split("/")[1]);
        var monthA = parseInt(a.MONTH_YEAR.split("/")[0]);
        var monthB = parseInt(b.MONTH_YEAR.split("/")[0]);

        // First sort by year, then by month if years are the same
        if (yearA === yearB) {
          return monthB - monthA;  // Descending order for months if years are the same
        }
        return yearB - yearA; // Descending order for years
      });

      // Update the model with sorted data
      oModel.setProperty("/data", aData);
    },


    onFilterByYear: function () {
      var sMonthYear = this.getView().byId("monthYearInput").getValue();  // Assuming a single input for both month and year, e.g., "01/2022"

      // Get the model and original data
      var oModel = this.getView().getModel("oModelMonthlyDisplay");

      // If no month/year is entered, reset the filter to show all data
      if (!sMonthYear) {
        oModel.setProperty("/data", this.aOriginalData);  // Reset to the original data
        MessageToast.show("Filter reset. Showing all data.");
        return;  // Exit the function
      }

      // Split the input value (MM/YYYY) into month and year
      var aDateParts = sMonthYear.split("/");

      // If there are 2 parts (MM/YYYY), set month and year
      // If only year (4 digits) is entered, set month to undefined
      var sMonth = aDateParts.length === 2 ? aDateParts[0] : undefined;  // Month is undefined if there's no month part
      var sYear = aDateParts.length === 2 ? aDateParts[1] : aDateParts[0];  // Year is the second part if month is provided; otherwise, it's the first part (for year only)

      // If no valid year is provided, show a message and return
      if (!sYear) {
        MessageToast.show("Please enter a valid month/year.");
        return;
      }

      // Filter the data based on the year and month
      var aFilteredData = this.aOriginalData.filter(function (item) {
        var itemYear = item.MONTH_YEAR.split("/")[1];  // Extract year part from MONTH_YEAR (e.g., "2021")
        var itemMonth = item.MONTH_YEAR.split("/")[0];  // Extract month part from MONTH_YEAR (e.g., "12")

        // If month is provided, filter based on both year and month
        // If month is not provided, filter only based on year
        if (sMonth && sMonth !== "") {
          return itemYear === sYear && itemMonth === sMonth;
        } else {
          return itemYear === sYear;
        }
      });

      // Sort the filtered data by month if only year is provided
      if (!sMonth) {
        aFilteredData.sort(function (a, b) {
          var aMonth = parseInt(a.MONTH_YEAR.split("/")[0], 10); // Month part of a (use index 0 for month)
          var bMonth = parseInt(b.MONTH_YEAR.split("/")[0], 10); // Month part of b (use index 0 for month)
          return aMonth - bMonth;  // Ascending order (this will correctly sort by month)
        });
      }

      // Update the model with the filtered and sorted data
      oModel.setProperty("/data", aFilteredData);

      // Show a message if no data matches the filter
      if (aFilteredData.length === 0) {
        MessageToast.show("No data found for the entered month/year!");
      }
    }

    });
  }
);